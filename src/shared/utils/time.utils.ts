import { DateTime } from 'luxon';

export class TimeUtils {
  /**
   * Convert a UTC date to the user's local time for display.
   */
  static formatForDisplay(date: Date, locale: string = 'en'): string {
    const luxonDate = DateTime.fromJSDate(date, { zone: 'utc' }).setZone(
      'Asia/Riyadh',
    );
    return luxonDate.setLocale(locale).toFormat('EEEE d MMMM yyyy - h:mm a');
  }
}
