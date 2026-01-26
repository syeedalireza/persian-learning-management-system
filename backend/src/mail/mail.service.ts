import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

/**
 * Mail Service
 * 
 * Handles all email sending operations.
 * Uses Handlebars templates for rich HTML emails.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private mailerService: MailerService) {}

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'خوش آمدید به سیستم LMS',
        template: 'welcome',
        context: {
          name,
          loginUrl: process.env.APP_URL || 'http://localhost',
        },
      });

      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send welcome email to ${email}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(email: string, resetToken: string): Promise<void> {
    const resetLink = `${process.env.APP_URL || 'http://localhost'}/reset-password?token=${resetToken}`;

    try {
      await this.mailerService.sendMail({
        to: email,
        subject: 'بازیابی رمز عبور',
        template: 'password-reset',
        context: {
          resetLink,
          expiresIn: '24 ساعت',
        },
      });

      this.logger.log(`Password reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send password reset email: ${error.message}`);
      throw error;
    }
  }

  /**
   * Send grade notification email
   */
  async sendGradeNotification(
    email: string,
    studentName: string,
    courseName: string,
    grade: number,
  ): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: `نمره جدید در درس ${courseName}`,
        template: 'grade-notification',
        context: {
          studentName,
          courseName,
          grade,
        },
      });

      this.logger.log(`Grade notification sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send grade notification: ${error.message}`);
    }
  }

  /**
   * Send assignment reminder
   */
  async sendAssignmentReminder(
    email: string,
    studentName: string,
    assignmentTitle: string,
    dueDate: Date,
  ): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: `یادآوری: تکلیف ${assignmentTitle}`,
        template: 'assignment-reminder',
        context: {
          studentName,
          assignmentTitle,
          dueDate: dueDate.toLocaleDateString('fa-IR'),
        },
      });

      this.logger.log(`Assignment reminder sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send assignment reminder: ${error.message}`);
    }
  }

  /**
   * Send notice notification
   */
  async sendNoticeNotification(
    email: string,
    title: string,
    content: string,
  ): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to: email,
        subject: `اعلان: ${title}`,
        template: 'notice',
        context: {
          title,
          content,
        },
      });

      this.logger.log(`Notice notification sent to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send notice: ${error.message}`);
    }
  }

  /**
   * Send generic email
   */
  async sendGenericEmail(
    to: string,
    subject: string,
    html: string,
  ): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject,
        html,
      });

      this.logger.log(`Email sent to ${to}`);
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`);
      throw error;
    }
  }
}
