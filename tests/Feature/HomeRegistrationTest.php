<?php

namespace Tests\Feature;

use App\Mail\RegistrationOtpMail;
use App\Models\OtpVerification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class HomeRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_registration_screen_can_be_rendered(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $captcha = session('registration_captcha_answer');
        $this->assertNotEmpty($captcha);
        $this->assertMatchesRegularExpression('/^[A-Za-z0-9]{6}$/', $captcha);
    }

    public function test_user_can_request_and_verify_inline_otp(): void
    {
        Mail::fake();

        $sendResponse = $this->postJson(route('home.otp.send'), [
            'email' => 'delegate@example.com',
        ]);

        $sendResponse->assertOk();

        $sentOtp = null;
        Mail::assertSent(RegistrationOtpMail::class, function (RegistrationOtpMail $mail) use (&$sentOtp) {
            $sentOtp = $mail->otp;

            return $mail->hasTo('delegate@example.com');
        });

        $this->assertNotNull($sentOtp);

        $verifyResponse = $this->postJson(route('home.otp.verify'), [
            'email' => 'delegate@example.com',
            'otp' => $sentOtp,
        ]);

        $verifyResponse->assertOk()->assertJson(['verified' => true]);
        $this->assertNotNull(OtpVerification::where('email', 'delegate@example.com')->first()?->verified_at);
    }

    public function test_registration_fails_if_email_otp_is_not_verified(): void
    {
        $this->get('/');
        $captchaAnswer = session('registration_captcha_answer');

        $response = $this->post(route('home.register'), [
            'country' => 'India',
            'name' => 'Test Delegate',
            'email' => 'unverified@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'captcha' => $captchaAnswer,
        ]);

        $response->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_registration_fails_with_incorrect_captcha(): void
    {
        $this->get('/');

        $response = $this->post(route('home.register'), [
            'country' => 'India',
            'name' => 'Test Delegate',
            'email' => 'delegate@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'captcha' => '999',
        ]);

        $response->assertSessionHasErrors('captcha');
        $this->assertGuest();
    }

    public function test_captcha_is_case_sensitive(): void
    {
        $this->get('/');
        $captchaAnswer = session('registration_captcha_answer');
        $wrongCaseCaptcha = strtolower($captchaAnswer) === $captchaAnswer
            ? strtoupper($captchaAnswer)
            : strtolower($captchaAnswer);

        $response = $this->post(route('home.register'), [
            'country' => 'India',
            'name' => 'Test Delegate',
            'email' => 'delegate@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'captcha' => $wrongCaseCaptcha,
        ]);

        $response->assertSessionHasErrors('captcha');
        $this->assertGuest();
    }

    public function test_user_can_register_after_verifying_otp_and_captcha(): void
    {
        Mail::fake();

        $this->get('/');
        $captchaAnswer = session('registration_captcha_answer');

        $this->postJson(route('home.otp.send'), [
            'email' => 'delegate@example.com',
        ])->assertOk();

        $sentOtp = null;
        Mail::assertSent(RegistrationOtpMail::class, function (RegistrationOtpMail $mail) use (&$sentOtp) {
            $sentOtp = $mail->otp;

            return true;
        });

        $this->postJson(route('home.otp.verify'), [
            'email' => 'delegate@example.com',
            'otp' => $sentOtp,
        ])->assertOk();

        $response = $this->post(route('home.register'), [
            'country' => 'India',
            'name' => 'Test Delegate',
            'email' => 'delegate@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'captcha' => $captchaAnswer,
        ]);

        $this->assertAuthenticated();
        $response->assertRedirect(route('dashboard', absolute: false));

        $user = User::where('email', 'delegate@example.com')->first();
        $this->assertNotNull($user);
        $this->assertSame('India', $user->country);
        $this->assertNotNull($user->email_verified_at);
    }
}
