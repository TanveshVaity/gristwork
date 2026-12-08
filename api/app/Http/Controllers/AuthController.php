<?php

namespace App\Http\Controllers;

use App\Models\User;
use Closure;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Throwable;

class AuthController extends Controller
{
    public function register(Request $request): User
    {
        $this->lowercaseEmail($request);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users'],
            // bcrypt reads only the first 72 bytes, and max: counts characters.
            'password' => ['bail', 'required', 'string', 'min:8', function (string $attribute, string $value, Closure $fail): void {
                if (strlen($value) > 72) {
                    $fail('The password is too long.');
                }
            }],
        ]);

        $user = $this->createUser($data);

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return $user;
    }

    public function login(Request $request): User
    {
        $this->lowercaseEmail($request);

        $credentials = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::guard('web')->attempt($credentials)) {
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        $request->session()->regenerate();

        return Auth::guard('web')->user();
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    public function redirectToGoogle(): RedirectResponse
    {
        if (blank(config('services.google.client_id'))) {
            return $this->toFrontend('/login?error=google');
        }

        return Socialite::driver('google')->redirect();
    }

    public function handleGoogleCallback(Request $request): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (Throwable $e) {
            // Covers a declined consent screen as well as a bad state or token.
            report($e);

            return $this->toFrontend('/login?error=google');
        }

        try {
            $user = DB::transaction(fn () => $this->userForGoogle($googleUser));
        } catch (ValidationException) {
            // Another signup took the same email a moment ago.
            $user = null;
        }

        if (! $user) {
            return $this->toFrontend('/login?error=google');
        }

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return $this->toFrontend('/home');
    }

    private function toFrontend(string $path): RedirectResponse
    {
        return redirect()->away(config('app.frontend_url').$path);
    }

    /**
     * Find, link or create the account for a Google identity. Returns null when the
     * identity is new and Google has not verified its email.
     */
    private function userForGoogle(SocialiteUser $googleUser): ?User
    {
        $identity = ['provider' => 'google', 'provider_user_id' => $googleUser->getId()];

        if ($userId = DB::table('social_accounts')->where($identity)->value('user_id')) {
            return User::find($userId);
        }

        if (($googleUser->getRaw()['email_verified'] ?? false) !== true) {
            return null;
        }

        $email = Str::lower($googleUser->getEmail());
        $user = User::where('email', $email)->first()
            ?? $this->createUser(['name' => Str::limit($googleUser->getName() ?: 'user', 255, ''), 'email' => $email]);

        if (! $user->email_verified_at) {
            // Nobody proved they own this address before now, so any password or
            // session on the account may belong to someone else. Revoke both.
            $user->forceFill(['email_verified_at' => now(), 'password' => null, 'remember_token' => null])->save();
            // ponytail: only revokes sessions while SESSION_DRIVER=database.
            DB::table('sessions')->where('user_id', $user->id)->delete();
        }

        DB::table('social_accounts')->insert($identity + [
            'user_id' => $user->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return $user;
    }

    /**
     * Emails are unique on lower(email), so they are stored and looked up lowercased.
     */
    private function lowercaseEmail(Request $request): void
    {
        if (is_string($email = $request->input('email'))) {
            $request->merge(['email' => Str::lower($email)]);
        }
    }

    /**
     * The unique indexes settle simultaneous signups: a lost username race retries
     * with a new one, a lost email race is reported like any taken email.
     *
     * @param  array{name: string, email: string, password?: string}  $data
     */
    private function createUser(array $data): User
    {
        try {
            return retry(
                3,
                fn () => DB::transaction(fn () => User::create(
                    $data + ['username' => $this->availableUsername($data['name'])]
                )),
                when: fn (Throwable $e) => str_contains($e->getMessage(), 'users_username_unique'),
            );
        } catch (UniqueConstraintViolationException $e) {
            if (str_contains($e->getMessage(), 'users_email_lower_unique')) {
                throw ValidationException::withMessages(['email' => __('validation.unique', ['attribute' => 'email'])]);
            }

            throw $e;
        }
    }

    /**
     * Derive a public username from the name, never from the email, which stays private.
     * Reserved, taken and previously used names get a numeric suffix.
     */
    private function availableUsername(string $name): string
    {
        $slug = preg_replace('/[^a-z0-9-]+/', '', Str::slug(str_contains($name, '@') ? '' : $name));
        $base = trim(substr($slug, 0, 20), '-') ?: 'user';
        $username = $base;

        while (in_array($username, config('usernames.reserved'), true)
            || User::where('username', $username)->exists()
            || DB::table('username_history')->where('username', $username)->exists()) {
            $username = $base.'-'.random_int(1000, 9999);
        }

        return $username;
    }
}
