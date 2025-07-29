import { DateTime } from 'luxon';

export class TimeUtils {
  static prepareAgeFilters(query: any): any {
    const queryObj = { ...query };

    // Check if we have age filters in object notation
    if (queryObj.age && typeof queryObj.age === 'object') {
      const ageFilters = queryObj.age;
      const dateOfBirthFilters: any = {};
      const now = DateTime.now().setZone('UTC');

      // Convert age filters to dateOfBirth filters
      if (ageFilters.gte !== undefined) {
        const minAge = Number(ageFilters.gte);
        if (!isNaN(minAge)) {
          // For age >= X: dateOfBirth must be <= (now - X years)
          dateOfBirthFilters.$lte = now.minus({ years: minAge }).toJSDate();
        }
      }

      if (ageFilters.lte !== undefined) {
        const maxAge = Number(ageFilters.lte);
        if (!isNaN(maxAge)) {
          // For age <= X: dateOfBirth must be >= (now - X - 1 years)
          dateOfBirthFilters.$gte = now
            .minus({ years: maxAge + 1 })
            .plus({ days: 1 })
            .toJSDate();
        }
      }

      // Replace age filters with dateOfBirth filters
      if (Object.keys(dateOfBirthFilters).length > 0) {
        // Remove the age filter from query
        delete queryObj.age;
        // Add dateOfBirth filter
        queryObj.dateOfBirth = dateOfBirthFilters;
      } else {
        // Remove if no valid filters
        delete queryObj.age;
      }
    }

    return queryObj;
  }

  /**
   * Calculate age from dateOfBirth
   */
  static calculateAge(dateOfBirth: Date): number {
    if (!dateOfBirth) return null;
    const now = DateTime.now().setZone('UTC');
    const birthDate = DateTime.fromJSDate(dateOfBirth);
    const age = now.diff(birthDate, 'years').years;
    return Math.floor(age);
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
