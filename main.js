// Do your work here...
console.log("Hello, world!");

const books = [];
const RENDER_EVENT = "render-book";
const SAVED_EVENT = "saved-book";
const STORAGE_KEY = "BOOKSHELF_APP";
let bookBeingEdited = null;

document.addEventListener("DOMContentLoaded", function () {
  const bookForm = document.getElementById("bookForm");
  const bookTitle = document.getElementById("bookFormTitle");
  const bookAuthor = document.getElementById("bookFormAuthor");
  const bookYear = document.getElementById("bookFormYear");
  const bookIsComplete = document.getElementById("bookFormIsComplete");
  const updateBookBtn = document.getElementById("updateDataBook");
  const searchForm = document.getElementById("searchBook");
  const searchInput = document.getElementById("searchBookTitle");

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchBook(searchInput.value);
  });

  updateBookBtn.addEventListener("click", function (event) {
    event.preventDefault(); // penting karena ini button submit

    if (!bookBeingEdited) return;

    bookBeingEdited.title = document.getElementById("bookFormTitle").value;
    bookBeingEdited.author = document.getElementById("bookFormAuthor").value;
    bookBeingEdited.year = document.getElementById("bookFormYear").value;
    bookBeingEdited.isComplete =
      document.getElementById("bookFormIsComplete").checked;

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();

    resetFormState();
    bookBeingEdited = null;
  });

  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();
    addBook();
    bookTitle.value = "";
    bookAuthor.value = "";
    bookYear.value = "";
    bookIsComplete.checked = false;
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }
});

document.addEventListener(RENDER_EVENT, function () {
  const uncompletedBookList = document.getElementById("incompleteBookList");
  uncompletedBookList.innerHTML = "";

  const completedTBookList = document.getElementById("completeBookList");
  completedTBookList.innerHTML = "";

  for (const bookItem of books) {
    const bookElement = makeBook(bookItem);
    if (!bookItem.isComplete) {
      uncompletedBookList.append(bookElement);
    } else {
      completedTBookList.append(bookElement);
    }
  }
});

document.addEventListener(SAVED_EVENT, function () {
  console.log(localStorage.getItem(STORAGE_KEY));
});

function generateId() {
  return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
  return {
    id,
    title,
    author,
    year,
    isComplete,
  };
}

function addBook() {
  const bookTitle = document.querySelector("#bookFormTitle").value;
  const bookAuthor = document.querySelector("#bookFormAuthor").value;
  const bookYear = document.querySelector("#bookFormYear").value;
  const bookIsComplete = document.querySelector("#bookFormIsComplete").checked;

  const generateID = generateId();
  const bookObject = generateBookObject(
    generateID,
    bookTitle,
    bookAuthor,
    bookYear,
    bookIsComplete,
  );
  books.push(bookObject);

  document.dispatchEvent(new Event(RENDER_EVENT));

  saveData();
}

function makeBook(bookObject) {
  const bookTitle = document.createElement("h3");
  bookTitle.innerText = bookObject.title;
  bookTitle.setAttribute("data-testid", "bookItemTitle");

  const bookAuthor = document.createElement("p");
  bookAuthor.innerText = `Penulis: ${bookObject.author}`;
  bookAuthor.setAttribute("data-testid", "bookItemAuthor");

  const bookYear = document.createElement("p");
  bookYear.innerText = `Tahun: ${bookObject.year}`;
  bookYear.setAttribute("data-testid", "bookItemYear");

  const finishRead = document.createElement("button");
  finishRead.classList.add("finish-read-btn");
  finishRead.setAttribute("data-testid", "bookItemIsCompleteButton");
  finishRead.innerText = "Selesai dibaca";

  const unfinishRead = document.createElement("button");
  unfinishRead.classList.add("unfinish-read-btn");
  unfinishRead.setAttribute("data-testid", "bookItemIsUncompleteButton");
  unfinishRead.innerText = "Belum Selesai dibaca";

  const deleteBook = document.createElement("button");
  deleteBook.classList.add("delete-book-btn");
  deleteBook.setAttribute("data-testid", "bookItemDeleteButton");
  deleteBook.innerText = "Hapus Buku";

  const editButton = document.createElement("button");
  editButton.classList.add("edit-book-btn");
  editButton.setAttribute("data-testid", "bookItemEditButton");
  editButton.innerText = "Edit Buku";

  const containerBtn = document.createElement("div");
  if (!bookObject.isComplete) {
    containerBtn.append(finishRead);
    finishRead.addEventListener("click", function () {
      addToFinishRead(bookObject.id);
    });
  }else{
    containerBtn.append(unfinishRead);
    unfinishRead.addEventListener('click', function(){
      undoToUnfinishedRead(bookObject.id);
    })
  }

  containerBtn.append(deleteBook);
  containerBtn.append(editButton);

  const container = document.createElement("div");
  container.setAttribute("data-bookid", bookObject.id);
  container.setAttribute("data-testid", "bookItem");

  container.append(bookTitle);
  container.append(bookAuthor);
  container.append(bookYear);
  container.append(containerBtn);

  deleteBook.addEventListener("click", function () {
    removeBook(bookObject.id);
  });

  editButton.addEventListener("click", function () {
    editBook(bookObject.id);
  });

  return container;
}

function saveData() {
  if (isStorageExist()) {
    const parsed = JSON.stringify(books);
    localStorage.setItem(STORAGE_KEY, parsed);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function isStorageExist() {
  if (typeof Storage === undefined) {
    alert("Browser kamu tidak mendukung local storage");
    return false;
  }
  return true;
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(STORAGE_KEY);
  let data = JSON.parse(serializedData);

  if (data !== null) {
    for (const todo of data) {
      books.push(todo);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}

function addToFinishRead(bookId) {
  const bookTarget = findBook(bookId);

  if (bookTarget === null) return;
  bookTarget.isComplete = true;

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}
function undoToUnfinishedRead(bookId) {
  const bookTarget = findBook(bookId);

  if (bookTarget === null) return;
  bookTarget.isComplete = false;

  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function removeBook(bookId) {
  const bookTarget = findBookIndex(bookId);

  if (bookTarget === null) return;
  books.splice(bookTarget, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  saveData();
}

function editBook(bookId) {
  const bookTarget = findBook(bookId);
  bookBeingEdited = bookTarget; // simpan target

  document.querySelector("#bookFormTitle").value = bookTarget.title;
  document.querySelector("#bookFormAuthor").value = bookTarget.author;
  document.querySelector("#bookFormYear").value = bookTarget.year;
  document.querySelector("#bookFormIsComplete").checked = bookTarget.isComplete;

  document.querySelector("#bookFormSubmit").classList.add("hidden");
  document.querySelector("#updateDataBook").classList.remove("hidden");
}

function searchBook(keyword) {
  const uncompletedBookList = document.getElementById("incompleteBookList");
  const completedBookList = document.getElementById("completeBookList");

  uncompletedBookList.innerHTML = "";
  completedBookList.innerHTML = "";

  const lowerKeyword = keyword.toLowerCase();

  for (const bookItem of books) {
    if (bookItem.title.toLowerCase().includes(lowerKeyword)) {
      const bookElement = makeBook(bookItem);

      if (!bookItem.isComplete) {
        uncompletedBookList.append(bookElement);
      } else {
        completedBookList.append(bookElement);
      }
    }
  }
}

function findBook(bookId) {
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function resetFormState() {
  const submitButton = document.getElementById("bookFormSubmit");
  const updateButton = document.getElementById("updateDataBook");

  submitButton.classList.remove("hidden");
  updateButton.classList.add("hidden");

  document.getElementById("bookForm").reset();
}
