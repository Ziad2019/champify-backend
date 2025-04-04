export class APIFeatures {
  paginationResults: any;
  constructor(
    public mongooseQuery: any,
    public query: any,
  ) {
    this.mongooseQuery = mongooseQuery;
    this.query = query;
    this.paginationResults = {};
  }

  filter() {
    const queryStringObj = { ...this.query };
    const excludedFields = ['page', 'limit', 'fields', 'sort'];
    excludedFields.forEach((field) => delete queryStringObj[field]);

    // Check if we need to perform operator replacement
    let queryStr = JSON.stringify(queryStringObj);

    // Modified regex to avoid replacing operators that already have $ prefix
    queryStr = queryStr.replace(
      /"(gt|gte|lt|lte|ne)":/g,
      (match, operator) => `"$${operator}":`,
    );

    this.mongooseQuery = this.mongooseQuery.find(JSON.parse(queryStr));
    return this;
  }

  paginate(countDocuments: number) {
    const page = Number(this.query.page) || 1;
    const limit = Number(this.query.limit) || 100;
    const skip = (page - 1) * limit;

    this.mongooseQuery = this.mongooseQuery.skip(skip).limit(limit);
    this.paginationResults = {
      currentPage: page,
      limit,
      numberOfPages: Math.ceil(countDocuments / limit),
      next: skip + limit < countDocuments ? page + 1 : null,
      prev: skip > 0 ? page - 1 : null,
    };

    return this;
  }

  sort() {
    if (this.query.sort) {
      const sortBy = this.query.sort.split(',').join(' ');
      this.mongooseQuery = this.mongooseQuery.sort(sortBy);
    } else {
      this.mongooseQuery = this.mongooseQuery.sort('-createdAt');
    }
    return this;
  }

  limitFields() {
    if (this.query.fields) {
      const fields = this.query.fields.split(',').join(' ');
      this.mongooseQuery = this.mongooseQuery.select(fields);
    } else {
      this.mongooseQuery = this.mongooseQuery.select('-__v');
    }
    return this;
  }
}
