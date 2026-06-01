import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import { DatabaseService } from 'src/database/database.service';

export interface SubScheduleItem {
  label: string;
  startTime: string;
  endTime: string;
}

export interface ScheduleItem {
  type: string;
  startTime: string;
  endTime: string | null;
  subItems?: SubScheduleItem[];
}

export interface TimetableData {
  title: string;
  schedule: ScheduleItem[];
}

@Injectable()
export class ImageAnalysisService {
  private readonly ai: GoogleGenAI;

  constructor(private readonly database: DatabaseService) {
    // Use nestjs configService
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  /**
   * Analyzes the uploaded image and returns the structured JSON.
   * @returns
   */
  async analyze(fileObject: Express.Multer.File) {
    const hash = crypto
      .createHash('sha256')
      .update(fileObject.buffer)
      .digest('hex');

    try {
      console.log('Using Gemini Api');

      const response = await this.ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: [
          {
            text: `Extract the schedule details according to the defined schema. Normalize all times to HH:MM AM/PM format. For items with sub-activities (like Meditation), calculate the absolute startTime and endTime for the parent block based on its sub-items, and put the inner items in the subItems array. If an event has no end time, set it to null
                  Follow these strict cleaning and normalization guidelines for text properties:
                  1 . Normalize Ordinal Spacing: Ensure ordinal abbreviations do not have space separators between the number and suffix (prefer "1st", "2nd", "3rd", "4th", "6th" instead of "1 st", "2 nd", "3 rd", "4 th", "6 th").
                  2. Standard Parentheses: Ensure single spaces precede opening parentheses, and remove internal padding spaces (prefer "Bell Timings (Tuesday 28th April 2026)" instead of "Bell Timings( Tuesday 28th April 2026 )").
                  3. Capitalize Properly: Clean up irregular casing and capitalize standard titles ("Assembly", "Meditation", "CT Period").
                  4. Count and format the "Breaks" as 1st Break, 2nd Break e.t.c
                  5. Time Standardization: Formatter all extracted start and end times cleanly using the standard format: "HH:MM AM/PM" (e.g., "07:35 AM", "12:20 PM").`,
          },
          {
            // Convert the raw Multer buffer into the format Gemini expects
            inlineData: {
              data: fileObject.buffer.toString('base64'),
              mimeType: fileObject.mimetype,
            },
          },
        ],
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              schedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    startTime: { type: Type.STRING },
                    endTime: { type: Type.STRING, nullable: true },
                    subItems: {
                      type: Type.ARRAY,
                      nullable: true,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          startTime: { type: Type.STRING },
                          endTime: { type: Type.STRING },
                        },
                        required: ['label', 'startTime', 'endTime'],
                      },
                    },
                  },
                  required: ['type', 'startTime'],
                },
              },
            },
            required: ['title', 'schedule'],
          },
        },
      });

      // Gemini guarantees the text matches the schema, so we can safely parse it.
      const responseText = response.text;

      // 3. Handle the 'undefined' case
      if (!responseText) {
        throw new InternalServerErrorException(
          'Gemini returned an empty response.',
        );
      }

      const bellTimings = { hash: hash, schedule: responseText };
      await this.database.saveBellTimings(bellTimings);

      // 4. Parse and cast to fix the 'unsafe return of any' error
      const parsedData = JSON.parse(responseText) as TimetableData;
      return parsedData;
    } catch (error) {
      console.error('Error analyzing image with Gemini:', error);
      throw new InternalServerErrorException(
        `Failed to extract schedule data from the image. ${error}`,
      );
    }
  }
}
