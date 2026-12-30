// Function to get user data from localStorage
function getUsersFromLocalStorage() {
  const storedUsers = localStorage.getItem("users");
  return storedUsers ? JSON.parse(storedUsers) : [];
}

// Function to save user data to localStorage
function saveUsersToLocalStorage(users) {
  localStorage.setItem("users", JSON.stringify(users));
}

// Array to store registered users
let users = getUsersFromLocalStorage();
console.log(users);
// Function to register a new user
function registerUser() {
  const studentNumber = document.getElementById("studentNumber").value;
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  // Validate password match
  if (password !== confirmPassword || password == "") {
    alert("Passwords do not match. Please try again.");
    return;
  }

  // Validate unique phone number
  if (isStudentNumberUnique(studentNumber)) {
    alert("Student number is already registered.");
    return;
  }

  if(studentNumber == ""){
    alert("Invalid student number.")
    return;
  }

  // Create a new user object
  const newUser = {
    id: generateUniqueId(),
    password,
    studentNumber,
  };

  // Add the new user to the array
  users.push(newUser);
  console.log(users);
  saveUsersToLocalStorage(users);
  alert("Registration successful!");

  // Clear the form
  document.getElementById("registrationForm").reset();
  window.location.href = "index.html";
}

function isStudentNumberUnique(studentNumber) {
  return users.some((user) => user.studentNumber === studentNumber);
}

// Function to generate a unique ID (simple increment for demonstration purposes)
function generateUniqueId() {
  return users.length + 1;
}

///login page
function login() {
  console.log(users);
  const loginSN = document.getElementById("loginSN").value;
  const loginPassword = document.getElementById("loginPassword").value;

  // Hardcoded teacher bypass
  if (loginSN === "teacher") {
    // Create a mock or default teacher object to store in session};
    sessionStorage.setItem("currentUser", "teacher");
    
    // Redirect to the teacher-specific page
    window.location.href = "teacher/tbooking.html";
    return;
  }

  const user = users.find((user) => user.studentNumber === loginSN);

  // If no user found or password is incorrect, show an alert
  if (!user || user.password !== loginPassword) {
    alert("Invalid email or password. Please try again.");
    return;
  }
  
  // If login is successful, store user information in sessionStorage
  sessionStorage.setItem("currentUser", user.studentNumber);

  // If login is successful, redirect to another page
  window.location.href = "loggedin.html";
}

var bookForm = document.getElementById("Bookform");

var bookForm = document.getElementById("Bookform");
var repeatBox = document.getElementById("repeatBooking");
var repeatOptions = document.getElementById("repeatOptions");
var repeatFrequency = document.getElementById("repeatFrequency");
var secondDay = document.getElementById("secondDay");
var repeatUntil = document.getElementById("repeatUntil");

function isPastDate(dateStr) {
  var picked = new Date(dateStr + "T00:00:00");
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  return picked < today;
}

if (repeatBox) {
  repeatBox.addEventListener("change", function () {
    repeatOptions.hidden = !repeatBox.checked;
  });
}

if (repeatFrequency) {
  repeatFrequency.addEventListener("change", function () {
    secondDay.hidden = repeatFrequency.value !== "twice";
  });
}

function addDays(value, days) {
  var d = new Date(value + "T00:00:00");
  d.setDate(d.getDate() + days);
  var month = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function repeatDates(start, end, frequency, extraDay) {
  var dates = [];
  var firstDay = new Date(start + "T00:00:00").getDay();
  var date = start;

  if (frequency === "twice") {
    while (date <= end) {
      var weekday = new Date(date + "T00:00:00").getDay();
      if (weekday === firstDay || weekday === Number(extraDay)) {
        dates.push(date);
      }
      date = addDays(date, 1);
    }
    return dates;
  }

  var step = frequency === "biweekly" ? 14 : 7;
  while (date <= end) {
    dates.push(date);
    date = addDays(date, step);
  }
  return dates;
}

if (bookForm) {
  bookForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var booking = Object.fromEntries(new FormData(event.target));
    booking.username = sessionStorage.getItem("currentUser");

    if (booking.room === "Computer Lab 1" || booking.room === "Computer Lab 2" || booking.room === "Science Lab") {
      booking.approval = "pending";
    } else {
      booking.approval = "approved";
    }

    var bookings = JSON.parse(localStorage.getItem("bookings")) || [];
    if (!Array.isArray(bookings)) {
      bookings = [];
    }

    var dates = [booking.date];

    if (repeatBox && repeatBox.checked) {
      if (repeatUntil.value === "" || repeatUntil.value < booking.date) {
        alert("Choose an end date after the start date.");
        return;
      }

      if (repeatFrequency.value === "twice") {
        var startDay = new Date(booking.date + "T00:00:00").getDay();
        if (secondDay.value === "" || Number(secondDay.value) === startDay) {
          alert("Choose a different second day.");
          return;
        }
      }

      dates = repeatDates(booking.date, repeatUntil.value, repeatFrequency.value, secondDay.value);
    }

    var skipped = [];
    var added = 0;

    dates.forEach(function (date) {
      var taken = bookings.some(function (b) {
        return b.approval !== "denied" && b.room === booking.room && b.date === date && b.timeSlot === booking.timeSlot;
      });

      if (taken) {
        skipped.push(date);
        return;
      }

      var one = Object.assign({}, booking);
      one.date = date;
      bookings.push(one);
      added = added + 1;
    });

    if (added === 0) {
      alert("Those dates are already booked.");
      return;
    }

    localStorage.setItem("bookings", JSON.stringify(bookings));

    if (skipped.length > 0) {
      alert("Booked " + added + ". Skipped: " + skipped.join(", "));
    }

    bookForm.reset();
    if (repeatOptions) {
      repeatOptions.hidden = true;
    }
    if (secondDay) {
      secondDay.hidden = true;
    }
    updateSlots();
    if (document.getElementById("bookingList")) {
      showMyBookings();
    }
  });
}

var editingIndex = -1;

var roomOptions = [
  "1A", "2A", "3A", "4A", "5A", "6A",
  "Computer Lab 1", "Computer Lab 2",
  "Science Lab", "School Hall", "Library Room"
];

var slotOptions = [
  "08:00-09:00", "09:00-10:00", "10:00-11:00", "11:00-12:00",
  "13:00-14:00", "14:00-15:00", "15:00-16:00", "16:00-17:00"
];

function optionList(values, selected) {
  return values.map(function (value) {
    var sel = value === selected ? " selected" : "";
    return "<option value=\"" + value + "\"" + sel + ">" + value + "</option>";
  }).join("");
}

function showMyBookings() {
  var list = document.getElementById("bookingList");
  if (!list) {
    return;
  }

  var currentUser = sessionStorage.getItem("currentUser");
  if (currentUser) {
    currentUser = currentUser.replace(/"/g, ''); 
  }

  var bookings = JSON.parse(localStorage.getItem("bookings"));
  if (!Array.isArray(bookings)) {
    bookings = [];
  }

  var mine = bookings.filter(function (b) {
    return b.username === currentUser && !isPastDate(b.date);
  });

  list.innerHTML = "";

  if (mine.length === 0) {
    list.innerHTML = "<tr><td colspan='5'>No active bookings yet</td></tr>";
    return;
  }

  mine.forEach(function (b) {
    var index = bookings.indexOf(b);
    if (index === -1) {
      index = bookings.findIndex(function (x) {
        return x.date === b.date && x.room === b.room && x.timeSlot === b.timeSlot && x.username === b.username;
      });
    }

    var row = document.createElement("tr");

    if (index === editingIndex) {
      row.innerHTML =
        "<td><input class='edit-date' type='date' value='" + b.date + "'></td>" +
        "<td><select class='edit-room'>" + optionList(roomOptions, b.room) + "</select></td>" +
        "<td><select class='edit-slot'>" + optionList(slotOptions, b.timeSlot) + "</select></td>" +
        "<td></td>" +
        "<td></td>";

      var saveBtn = document.createElement("button");
      saveBtn.textContent = "Save";
      saveBtn.addEventListener("click", function () {
        saveEdit(index, row);
      });
      row.lastElementChild.appendChild(saveBtn);
    } else {
      var status = "Pending";
      if (b.approval === "approved") {
        status = "Approved";
      } else if (b.approval === "denied") {
        status = "Denied";
      }

      row.innerHTML =
        "<td>" + b.date + "</td>" +
        "<td>" + b.room + "</td>" +
        "<td>" + b.timeSlot + "</td>" +
        "<td>" + status + "</td>" +
        "<td></td>";

      var editBtn = document.createElement("button");
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", function () {
        editingIndex = index;
        showMyBookings();
      });

      var cancelBtn = document.createElement("button");
      cancelBtn.textContent = "Cancel";
      cancelBtn.addEventListener("click", function () {
        var all = JSON.parse(localStorage.getItem("bookings")) || [];
        var i = all.findIndex(function (x) {
          return x.date === b.date && x.room === b.room && x.timeSlot === b.timeSlot && x.username === b.username;
        });
        if (i !== -1) {
          all.splice(i, 1);
          localStorage.setItem("bookings", JSON.stringify(all));
        }
        editingIndex = -1;
        showMyBookings();
      });

      row.lastElementChild.appendChild(editBtn);
      row.lastElementChild.appendChild(cancelBtn);
    }

    list.appendChild(row);
  });
}

function showPastBookings() {
  var list = document.getElementById("pastList");
  if (!list) {
    return;
  }

  var currentUser = sessionStorage.getItem("currentUser");
  if (currentUser) {
    currentUser = currentUser.replace(/"/g, '');
  }

  var bookings = JSON.parse(localStorage.getItem("bookings"));
  if (!Array.isArray(bookings)) {
    bookings = [];
  }

  var past = bookings.filter(function (b) {
    return b.username === currentUser && isPastDate(b.date);
  });

  list.innerHTML = "";

  if (past.length === 0) {
    list.innerHTML = "<tr><td colspan='4'>No past bookings</td></tr>";
    return;
  }

  past.forEach(function (b) {
    var status = "Waiting";
    if (b.approval === "approved") {
      status = "Approved";
    } else if (b.approval === "denied") {
      status = "Denied";
    }

    var row = document.createElement("tr");
    row.innerHTML =
      "<td>" + b.date + "</td>" +
      "<td>" + b.room + "</td>" +
      "<td>" + b.timeSlot + "</td>" +
      "<td>" + status + "</td>";
    list.appendChild(row);
  });
}

function saveEdit(index, row) {
  var date = row.querySelector(".edit-date").value;
  var room = row.querySelector(".edit-room").value;
  var timeSlot = row.querySelector(".edit-slot").value;

  if (date === "") {
    alert("Choose a date.");
    return;
  }

  var picked = new Date(date + "T00:00:00");
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  if (picked < today) {
    alert("That date has already passed.");
    return;
  }

  var bookings = JSON.parse(localStorage.getItem("bookings")) || [];
  var taken = bookings.some(function (b, i) {
    return i !== index && b.approval !== "denied" && b.room === room && b.date === date && b.timeSlot === timeSlot;
  });

  if (taken) {
    alert("This time slot is already booked.");
    return;
  }

  var old = bookings[index];
  if (!old) {
    alert("Booking not found.");
    return;
  }

  if (room === "Computer Lab A" || room === "Computer Lab B") {
    if (old.approval === "approved" && old.room === room) {
      old.approval = "approved";
    } else {
      old.approval = "pending";
    }
  } else {
    old.approval = "approved";
  }

  old.date = date;
  old.room = room;
  old.timeSlot = timeSlot;

  localStorage.setItem("bookings", JSON.stringify(bookings));
  editingIndex = -1;
  showMyBookings();
  if (typeof updateSlots === "function") {
    updateSlots();
  }
}

if (document.getElementById("bookingList")) {
  showMyBookings();
}

function loadBookings() {
  var bookings = JSON.parse(localStorage.getItem("bookings"));
  if (!Array.isArray(bookings)) {
    return [];
  }
  return bookings;
}

function updateSlots() {
  var roomInput = document.querySelector('[name="room"]');
  var dateInput = document.querySelector('[name="date"]');
  var select = document.querySelector('[name="timeSlot"]');
  if (!roomInput || !dateInput || !select) {
    return;
  }

  var bookings = loadBookings();

  for (var i = 0; i < select.options.length; i++) {
    var option = select.options[i];
    if (option.value === "") {
      continue;
    }

    var taken = bookings.some(function (b) {
      return b.approval !== "denied" && b.room === roomInput.value && b.date === dateInput.value && b.timeSlot === option.value;
    });

    option.disabled = taken;
    option.textContent = taken ? option.value : option.value;  }
}

var roomInput = document.querySelector('[name="room"]');
var dateInput = document.querySelector('[name="date"]');

if (roomInput && dateInput) {
  roomInput.addEventListener("input", updateSlots);
  dateInput.addEventListener("change", updateSlots);
  updateSlots();
}

function showPastBookings() {
  var list = document.getElementById("pastList");
  if (!list) {
    return;
  }

  var currentUser = sessionStorage.getItem("currentUser");
  var bookings = JSON.parse(localStorage.getItem("bookings"));
  if (!Array.isArray(bookings)) {
    bookings = [];
  }

  var past = bookings.filter(function (b) {
    return b.username === currentUser && isPastDate(b.date);
  });

  list.innerHTML = "";

  if (past.length === 0) {
    list.innerHTML = "<tr><td colspan='4'>No past bookings</td></tr>";
    return;
  }

  past.forEach(function (b) {
    var status = "Waiting";
    if (b.approval === "approved") {
      status = "Approved";
    } else if (b.approval === "denied") {
      status = "Denied";
    }

    var row = document.createElement("tr");
    row.innerHTML =
      "<td>" + b.date + "</td>" +
      "<td>" + b.room + "</td>" +
      "<td>" + b.timeSlot + "</td>" +
      "<td>" + status + "</td>";
    list.appendChild(row);
  });
}

if (document.getElementById("pastList")) {
  showPastBookings();
}