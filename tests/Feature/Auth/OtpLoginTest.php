<?php

namespace Tests\Feature\Auth;

use App\Mail\LoginOtpMail;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class OtpLoginTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_request_login_otp_and_is_redirected_to_otp_page(): void
    {
        Mail::fake();
        $user = User::factory()->create();

        $response = $this->post(route('login.otp.send'), [
            'email' => $user->email,
        ]);

        $response->assertRedirect(route('login.otp', absolute: false));
        $this->assertSame($user->email, session('login_otp_email'));

        Mail::assertSent(LoginOtpMail::class, function (LoginOtpMail $mail) use ($user) {
            return $mail->hasTo($user->email);
        });
    }

    public function test_login_otp_request_fails_for_unregistered_email(): void
    {
        $response = $this->post(route('login.otp.send'), [
            'email' => 'missing@example.com',
        ]);

        $response->assertSessionHasErrors('email');
    }

    public function test_otp_page_redirects_to_login_if_no_email_in_session(): void
    {
        $response = $this->get(route('login.otp'));

        $response->assertRedirect(route('login', absolute: false));
    }

    public function test_user_can_login_with_valid_otp(): void
    {
        Mail::fake();
        $user = User::factory()->create();

        $this->post(route('login.otp.send'), [
            'email' => $user->email,
        ]);

        $sentOtp = null;
        Mail::assertSent(LoginOtpMail::class, function (LoginOtpMail $mail) use (&$sentOtp) {
            $sentOtp = $mail->otp;

            return true;
        });

        $response = $this->post(route('login.otp.verify'), [
            'email' => $user->email,
            'otp' => $sentOtp,
        ]);

        $this->assertAuthenticatedAs($user);
        $response->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_user_cannot_login_with_invalid_otp(): void
    {
        Mail::fake();
        $user = User::factory()->create();

        $this->post(route('login.otp.send'), [
            'email' => $user->email,
        ]);

        $response = $this->post(route('login.otp.verify'), [
            'email' => $user->email,
            'otp' => '000000',
        ]);

        $response->assertSessionHasErrors('otp');
        $this->assertGuest();
    }
}
