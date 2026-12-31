
const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

const BOOKS_API_URL = process.env.BOOKS_API_URL || "http://127.0.0.1:8000";

// Internal endpoint used by Axios to retrieve the book database
public_users.get('/_internal/books-data', (req, res) => {
    return res.status(200).json(books);
});

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    users.push({ username, password });

    return res.status(201).json({
        message: "User successfully registered"
    });
});

// Get all books using Axios and async/await
public_users.get('/', async (req, res) => {
    try {
        const response = await axios.get(
            `${BOOKS_API_URL}/_internal/books-data`
        );

        return res.status(200).json(response.data);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve books",
            error: error.message
        });
    }
});

// Get book details based on ISBN using Axios
public_users.get('/isbn/:isbn', async (req, res) => {
    try {
        const response = await axios.get(
            `${BOOKS_API_URL}/_internal/books-data`
        );

        const isbn = req.params.isbn;
        const book = response.data[isbn];

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json(book);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve book",
            error: error.message
        });
    }
});

// Get books based on author using Axios
public_users.get('/author/:author', async (req, res) => {
    try {
        const response = await axios.get(
            `${BOOKS_API_URL}/_internal/books-data`
        );

        const author = req.params.author.toLowerCase();

        const result = Object.values(response.data).filter(book =>
            book.author.toLowerCase() === author
        );

        if (result.length === 0) {
            return res.status(404).json({
                message: "No books found for this author"
            });
        }

        return res.status(200).json(result);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve books by author",
            error: error.message
        });
    }
});

// Get books based on title using Axios
public_users.get('/title/:title', async (req, res) => {
    try {
        const response = await axios.get(
            `${BOOKS_API_URL}/_internal/books-data`
        );

        const title = req.params.title.toLowerCase();

        const result = Object.values(response.data).filter(book =>
            book.title.toLowerCase() === title
        );

        if (result.length === 0) {
            return res.status(404).json({
                message: "No books found with this title"
            });
        }

        return res.status(200).json(result);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve books by title",
            error: error.message
        });
    }
});

// Get book reviews based on ISBN
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    return res.status(200).json(books[isbn].reviews || {});
});

module.exports.general = public_users;
