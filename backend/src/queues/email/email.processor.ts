import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';

export interface EmailJobData {
  to: string;
  subject: string;
  body: string;
  template?: string;
  context?: Record<string, any>;
}

/**
 * Email Queue Processor
 * 
 * Processes email sending jobs in the background.
 * Handles various email types: welcome, notifications, password reset, etc.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Processor('email')
export class EmailProcessor {
  private readonly logger = new Logger(EmailProcessor.name);

  @Process('send-email')
  async handleSendEmail(job: Job<EmailJobData>) {
    this.logger.log(`Processing email job ${job.id} for ${job.data.to}`);

    try {
      const { to, subject, body } = job.data;

      // TODO: Implement actual email sending with NodeMailer
      // For now, just log
      this.logger.log(`Sending email to: ${to}`);
      this.logger.log(`Subject: ${subject}`);
      this.logger.debug(`Body: ${body}`);

      // Simulate email sending delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      this.logger.log(`Email sent successfully to ${to}`);
      
      return {
        success: true,
        sentAt: new Date(),
        recipient: to,
      };
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Process('send-welcome-email')
  async handleWelcomeEmail(job: Job<{ userId: string; email: string; name: string }>) {
    this.logger.log(`Sending welcome email to new user: ${job.data.email}`);

    const { email, name } = job.data;

    return this.handleSendEmail({
      id: job.id,
      data: {
        to: email,
        subject: 'خوش آمدید به سیستم LMS',
        body: `سلام ${name}،\n\nبه سیستم مدیریت آموزشی خوش آمدید!\n\nبا احترام،\nتیم LMS`,
      },
    } as any);
  }

  @Process('send-password-reset')
  async handlePasswordReset(job: Job<{ email: string; resetLink: string }>) {
    this.logger.log(`Sending password reset email to: ${job.data.email}`);

    const { email, resetLink } = job.data;

    return this.handleSendEmail({
      id: job.id,
      data: {
        to: email,
        subject: 'بازیابی رمز عبور',
        body: `برای بازیابی رمز عبور خود، روی لینک زیر کلیک کنید:\n\n${resetLink}\n\nاین لینک 24 ساعت معتبر است.`,
      },
    } as any);
  }

  @Process('send-notification')
  async handleNotification(job: Job<{ userId: string; email: string; title: string; message: string }>) {
    this.logger.log(`Sending notification email to: ${job.data.email}`);

    const { email, title, message } = job.data;

    return this.handleSendEmail({
      id: job.id,
      data: {
        to: email,
        subject: title,
        body: message,
      },
    } as any);
  }
}
