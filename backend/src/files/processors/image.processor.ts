import { Injectable, Logger } from '@nestjs/common';
import * as sharp from 'sharp';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';

/**
 * Image Processor
 * 
 * Handles image optimization, thumbnail generation, and format conversion.
 * Uses Sharp for high-performance image processing.
 * 
 * @author Alireza Aminzadeh
 * @created 2026-01-26
 */

export interface ImageProcessingOptions {
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
  resize?: {
    width?: number;
    height?: number;
    fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  };
}

export interface ThumbnailSizes {
  small: { width: number; height: number };
  medium: { width: number; height: number };
  large: { width: number; height: number };
}

@Injectable()
export class ImageProcessor {
  private readonly logger = new Logger(ImageProcessor.name);
  
  private readonly defaultSizes: ThumbnailSizes = {
    small: { width: 150, height: 150 },
    medium: { width: 400, height: 400 },
    large: { width: 800, height: 800 },
  };

  /**
   * Optimize image
   */
  async optimizeImage(
    inputPath: string,
    outputPath: string,
    options: ImageProcessingOptions = {},
  ): Promise<sharp.OutputInfo> {
    try {
      const {
        quality = 80,
        format = 'jpeg',
        resize,
      } = options;

      let pipeline = sharp(inputPath);

      if (resize) {
        pipeline = pipeline.resize({
          width: resize.width,
          height: resize.height,
          fit: resize.fit || 'cover',
          withoutEnlargement: true,
        });
      }

      // Apply format-specific optimizations
      switch (format) {
        case 'jpeg':
          pipeline = pipeline.jpeg({ quality, progressive: true });
          break;
        case 'png':
          pipeline = pipeline.png({ quality, compressionLevel: 9 });
          break;
        case 'webp':
          pipeline = pipeline.webp({ quality });
          break;
      }

      const info = await pipeline.toFile(outputPath);

      this.logger.log(`Image optimized: ${inputPath} -> ${outputPath}`);
      this.logger.debug(`Size: ${info.size} bytes, Format: ${info.format}`);

      return info;
    } catch (error) {
      this.logger.error(`Failed to optimize image: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate thumbnails in multiple sizes
   */
  async generateThumbnails(
    inputPath: string,
    outputDir: string,
    baseName: string,
  ): Promise<{ small: string; medium: string; large: string }> {
    try {
      // Ensure output directory exists
      if (!existsSync(outputDir)) {
        mkdirSync(outputDir, { recursive: true });
      }

      const thumbnails = {
        small: join(outputDir, `${baseName}-small.jpg`),
        medium: join(outputDir, `${baseName}-medium.jpg`),
        large: join(outputDir, `${baseName}-large.jpg`),
      };

      // Generate all sizes in parallel
      await Promise.all([
        this.optimizeImage(inputPath, thumbnails.small, {
          resize: this.defaultSizes.small,
          quality: 75,
          format: 'jpeg',
        }),
        this.optimizeImage(inputPath, thumbnails.medium, {
          resize: this.defaultSizes.medium,
          quality: 80,
          format: 'jpeg',
        }),
        this.optimizeImage(inputPath, thumbnails.large, {
          resize: this.defaultSizes.large,
          quality: 85,
          format: 'jpeg',
        }),
      ]);

      this.logger.log(`Thumbnails generated for ${baseName}`);

      return thumbnails;
    } catch (error) {
      this.logger.error(`Failed to generate thumbnails: ${error.message}`);
      throw error;
    }
  }

  /**
   * Convert image to WebP format
   */
  async convertToWebP(
    inputPath: string,
    outputPath: string,
    quality: number = 80,
  ): Promise<sharp.OutputInfo> {
    try {
      const info = await sharp(inputPath)
        .webp({ quality })
        .toFile(outputPath);

      this.logger.log(`Image converted to WebP: ${outputPath}`);
      return info;
    } catch (error) {
      this.logger.error(`Failed to convert to WebP: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extract image metadata
   */
  async getMetadata(imagePath: string): Promise<sharp.Metadata> {
    try {
      const metadata = await sharp(imagePath).metadata();
      
      this.logger.debug(`Metadata extracted: ${JSON.stringify(metadata)}`);
      
      return metadata;
    } catch (error) {
      this.logger.error(`Failed to extract metadata: ${error.message}`);
      throw error;
    }
  }

  /**
   * Compress image
   */
  async compressImage(
    inputPath: string,
    outputPath: string,
    targetSizeKB?: number,
  ): Promise<sharp.OutputInfo> {
    try {
      let quality = 80;
      let info: sharp.OutputInfo;

      do {
        info = await sharp(inputPath)
          .jpeg({ quality })
          .toFile(outputPath);

        // If target size specified and not met, reduce quality
        if (targetSizeKB && info.size > targetSizeKB * 1024) {
          quality -= 5;
          if (quality < 20) break; // Don't go below 20% quality
        } else {
          break;
        }
      } while (quality >= 20);

      this.logger.log(`Image compressed: ${info.size} bytes at ${quality}% quality`);

      return info;
    } catch (error) {
      this.logger.error(`Failed to compress image: ${error.message}`);
      throw error;
    }
  }
}
