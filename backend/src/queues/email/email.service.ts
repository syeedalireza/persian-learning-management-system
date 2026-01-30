import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';
import { EmailJobData } from './email.processor';

/**
 * Email Service
 * 
 * Service for queuing email jobs.
 * Provides methods to send various types of emails.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    @InjectQueue('email') private emailQueue: Queue,
  ) {}

  /**
   * Send generic email
   */
  async sendEmail(data: EmailJobData): Promise<void> {
    try {
      await this.emailQueue.add('send-email', data, {
        priority: 1,
      });
      this.logger.log(`Email queued for ${data.to}`);
    } catch (error) {
      this.logger.error(`Failed to queue email: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(userId: string, email: string, name: string): Promise<void> {
    await this.emailQueue.add('send-welcome-email', {
      userId,
      email,
      name,
    }, {
      priority: 2,
    });
    this.logger.log(`Welcome email queued for ${email}`);
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetLink: string): Promise<void> {
    await this.emailQueue.add('send-password-reset', {
      email,
      resetLink,
    }, {
      priority: 3, // High priority
    });
    this.logger.log(`Password reset email queued for ${email}`);
  }

  /**
   * Send notification email
   */
  async sendNotificationEmail(
    userId: string,
    email: string,
    title: string,
    message: string,
  ): Promise<void> {
    await this.emailQueue.add('send-notification', {
      userId,
      email,
      title,
      message,
    }, {
      priority: 1,
    });
    this.logger.log(`Notification email queued for ${email}`);
  }

  /**
   * Send bulk emails
   */
  async sendBulkEmails(emails: EmailJobData[]): Promise<void> {
    const jobs = emails.map((email) => ({
      name: 'send-email',
      data: email,
    }));

    await this.emailQueue.addBulk(jobs);
    this.logger.log(`${emails.length} emails queued for bulk sending`);
  }
}
