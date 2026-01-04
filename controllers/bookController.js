const Book = require('../models/Book');

// ==================== CREATE OPERATIONS ====================

/**
 * Create a new book
 * @param {Object} bookData - Book object with title, author, category, publishedYear, availableCopies
 * @returns {Promise} Created book document
 */
const createBook = async (bookData) => {
  try {
    const book = await Book.create(bookData);
    console.log(`✅ Book created: ${book.title}`);
    return book;
  } catch (error) {
    console.error(`❌ Error creating book: ${error.message}`);
    throw error;
  }
};

/**
 * Insert multiple books at once
 * @param {Array} booksArray - Array of book objects
 * @returns {Promise} Array of created books
 */
const insertMultipleBooks = async (booksArray) => {
  try {
    const books = await Book.insertMany(booksArray);
    console.log(`✅ Successfully inserted ${books.length} books`);
    return books;
  } catch (error) {
    console.error(`❌ Error inserting books: ${error.message}`);
    throw error;
  }
};

// ==================== READ OPERATIONS ====================

/**
 * Get all books
 * @returns {Promise} Array of all books
 */
const getAllBooks = async () => {
  try {
    const books = await Book.find().sort({ createdAt: -1 });
    console.log(`✅ Retrieved ${books.length} books`);
    return books;
  } catch (error) {
    console.error(`❌ Error retrieving books: ${error.message}`);
    throw error;
  }
};

/**
 * Get books by category
 * @param {String} category - Book category
 * @returns {Promise} Array of books in specified category
 */
const getBooksByCategory = async (category) => {
  try {
    const books = await Book.find({ category }).sort({ title: 1 });
    if (books.length === 0) {
      console.log(`⚠️ No books found in category: ${category}`);
    } else {
      console.log(`✅ Found ${books.length} books in category: ${category}`);
    }
    return books;
  } catch (error) {
    console.error(`❌ Error retrieving books by category: ${error.message}`);
    throw error;
  }
};

/**
 * Get books published after a specific year
 * @param {Number} year - Published year threshold
 * @returns {Promise} Array of books published after the specified year
 */
const getBooksByYear = async (year) => {
  try {
    const books = await Book.find({ publishedYear: { $gt: year } }).sort({ publishedYear: -1 });
    if (books.length === 0) {
      console.log(`⚠️ No books found published after ${year}`);
    } else {
      console.log(`✅ Found ${books.length} books published after ${year}`);
    }
    return books;
  } catch (error) {
    console.error(`❌ Error retrieving books by year: ${error.message}`);
    throw error;
  }
};

/**
 * Get a single book by ID
 * @param {String} bookId - Book MongoDB ID
 * @returns {Promise} Book document
 */
const getBookById = async (bookId) => {
  try {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new Error(`Book not found with ID: ${bookId}`);
    }
    console.log(`✅ Book found: ${book.title}`);
    return book;
  } catch (error) {
    console.error(`❌ Error retrieving book: ${error.message}`);
    throw error;
  }
};

// ==================== UPDATE OPERATIONS ====================

/**
 * Update available copies (increase or decrease)
 * @param {String} bookId - Book MongoDB ID
 * @param {Number} quantityChange - Number to add or subtract
 * @returns {Promise} Updated book document
 */
const updateAvailableCopies = async (bookId, quantityChange) => {
  try {
    // Validate input
    if (!Number.isInteger(quantityChange)) {
      throw new Error('Invalid update: Quantity must be an integer');
    }

    const book = await Book.findById(bookId);
    if (!book) {
      throw new Error(`Book not found with ID: ${bookId}`);
    }

    const newCopies = book.availableCopies + quantityChange;

    // Negative stock prevention
    if (newCopies < 0) {
      throw new Error(`Negative stock prevention: Cannot have negative available copies. Current: ${book.availableCopies}, Change: ${quantityChange}`);
    }

    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      { availableCopies: newCopies },
      { new: true, runValidators: true }
    );

    console.log(`✅ Updated "${updatedBook.title}": ${book.availableCopies} → ${updatedBook.availableCopies} copies`);
    return updatedBook;
  } catch (error) {
    console.error(`❌ Error updating copies: ${error.message}`);
    throw error;
  }
};

/**
 * Change book category
 * @param {String} bookId - Book MongoDB ID
 * @param {String} newCategory - New category
 * @returns {Promise} Updated book document
 */
const updateCategory = async (bookId, newCategory) => {
  try {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new Error(`Book not found with ID: ${bookId}`);
    }

    const oldCategory = book.category;
    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      { category: newCategory },
      { new: true, runValidators: true }
    );

    console.log(`✅ Updated "${updatedBook.title}" category: ${oldCategory} → ${updatedBook.category}`);
    return updatedBook;
  } catch (error) {
    console.error(`❌ Error updating category: ${error.message}`);
    throw error;
  }
};

/**
 * Update any book field
 * @param {String} bookId - Book MongoDB ID
 * @param {Object} updateData - Fields to update
 * @returns {Promise} Updated book document
 */
const updateBook = async (bookId, updateData) => {
  try {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new Error(`Book not found with ID: ${bookId}`);
    }

    const updatedBook = await Book.findByIdAndUpdate(
      bookId,
      updateData,
      { new: true, runValidators: true }
    );

    console.log(`✅ Book "${updatedBook.title}" updated successfully`);
    return updatedBook;
  } catch (error) {
    console.error(`❌ Error updating book: ${error.message}`);
    throw error;
  }
};

// ==================== DELETE OPERATIONS ====================

/**
 * Delete a book if available copies = 0
 * @param {String} bookId - Book MongoDB ID
 * @returns {Promise} Deleted book document or null
 */
const deleteBookIfOutOfStock = async (bookId) => {
  try {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new Error(`Book not found with ID: ${bookId}`);
    }

    if (book.availableCopies !== 0) {
      throw new Error(`Cannot delete: "${book.title}" has ${book.availableCopies} copies available. Only books with 0 copies can be deleted.`);
    }

    const deletedBook = await Book.findByIdAndDelete(bookId);
    console.log(`✅ Deleted book: "${deletedBook.title}" (Out of stock)`);
    return deletedBook;
  } catch (error) {
    console.error(`❌ Error deleting book: ${error.message}`);
    throw error;
  }
};

/**
 * Force delete a book (for admin purposes)
 * @param {String} bookId - Book MongoDB ID
 * @returns {Promise} Deleted book document
 */
const deleteBook = async (bookId) => {
  try {
    const book = await Book.findById(bookId);
    if (!book) {
      throw new Error(`Book not found with ID: ${bookId}`);
    }

    const deletedBook = await Book.findByIdAndDelete(bookId);
    console.log(`✅ Book deleted: "${deletedBook.title}"`);
    return deletedBook;
  } catch (error) {
    console.error(`❌ Error deleting book: ${error.message}`);
    throw error;
  }
};

module.exports = {
  createBook,
  insertMultipleBooks,
  getAllBooks,
  getBooksByCategory,
  getBooksByYear,
  getBookById,
  updateAvailableCopies,
  updateCategory,
  updateBook,
  deleteBookIfOutOfStock,
  deleteBook
};
