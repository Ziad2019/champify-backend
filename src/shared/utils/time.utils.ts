import { DateTime } from 'luxon';

export class TimeUtils {
  static prepareAgeFilters(query: any): any {
    const queryObj = { ...query };

    // Check if we have age filters in object notation
    if (queryObj.age && typeof queryObj.age === 'object') {
      const ageFilters = queryObj.age;
      const dateFilters: any = {};
      const now = DateTime.now().setZone('UTC');

      // Convert age filters to date filters
      if (ageFilters.gte !== undefined) {
        const minAge = Number(ageFilters.gte);
        if (!isNaN(minAge)) {
          // For age >= X: birth date must be <= (now - X years)
          dateFilters.$lte = now.minus({ years: minAge }).toJSDate();
        }
      }

      if (ageFilters.lte !== undefined) {
        const maxAge = Number(ageFilters.lte);
        if (!isNaN(maxAge)) {
          // For age <= X: birth date must be >= (now - X - 1 years)
          dateFilters.$gte = now
            .minus({ years: maxAge + 1 })
            .plus({ days: 1 })
            .toJSDate();
        }
      }

      // Replace age filters with date filters
      if (Object.keys(dateFilters).length > 0) {
        queryObj.age = dateFilters;
      } else {
        // Remove if no valid filters
        delete queryObj.age;
      }
    }

    return queryObj;
  }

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
