function sortBookings(list, sortBy) {
  var copy = list.slice();

  copy.sort(function (a, b) {
    if (sortBy === "date-asc") {
      return String(a.date).localeCompare(String(b.date));
    }
    if (sortBy === "date-desc") {
      return String(b.date).localeCompare(String(a.date));
    }
    if (sortBy === "room") {
      return String(a.room).localeCompare(String(b.room));
    }
    if (sortBy === "user") {
      return String(a.username || "").localeCompare(String(b.username || ""));
    }
    if (sortBy === "status") {
      return String(a.approval || "").localeCompare(String(b.approval || ""));
    }
    return 0;
  });

  return copy;
}

function isPastDate(dateStr) {
  var picked = new Date(dateStr + "T00:00:00");
  var today = new Date();
  today.setHours(0, 0, 0, 0);
  return picked < today;
}

function statusText(b) {
  if (b.approval === "approved") {
    return "Approved";
  }
  if (b.approval === "denied") {
    return "Denied";
  }
  return "Pending";
}

function findBookingIndex(bookings, b) {
  return bookings.findIndex(function (x) {
    return (
      x.date === b.date &&
      x.room === b.room &&
      x.timeSlot === b.timeSlot &&
      x.username === b.username
    );
  });
}

function fillTeacherTable(listId, rows, bookings, showActions) {
  var list = document.getElementById(listId);
  if (!list) {
    return;
  }

  list.innerHTML = "";

  if (rows.length === 0) {
    list.innerHTML = "<tr><td colspan='6'>No bookings</td></tr>";
    return;
  }

  rows.forEach(function (b) {
    var row = document.createElement("tr");
    row.innerHTML =
      "<td>" + b.date + "</td>" +
      "<td>" + b.room + "</td>" +
      "<td>" + b.timeSlot + "</td>" +
      "<td>" + (b.username || "") + "</td>" +
      "<td>" + statusText(b) + "</td>" +
      "<td></td>";

    if (showActions) {
      if (b.approval === "pending") {
        var approveBtn = document.createElement("button");
        approveBtn.textContent = "Approve";
        approveBtn.addEventListener("click", function () {
          var all = JSON.parse(localStorage.getItem("bookings")) || [];
          var i = findBookingIndex(all, b);
          if (i === -1) {
            alert("Booking not found");
            return;
          }
          all[i].approval = "approved";
          localStorage.setItem("bookings", JSON.stringify(all));
          approveBookings();
        });
        row.lastElementChild.appendChild(approveBtn);
      }

      if (b.approval !== "denied") {
        var denyBtn = document.createElement("button");
        denyBtn.textContent = "Deny";
        denyBtn.addEventListener("click", function () {
          var all = JSON.parse(localStorage.getItem("bookings")) || [];
          var i = findBookingIndex(all, b);
          if (i === -1) {
            alert("Booking not found");
            return;
          }
          all[i].approval = "denied";
          localStorage.setItem("bookings", JSON.stringify(all));
          approveBookings();
        });
        row.lastElementChild.appendChild(denyBtn);
      }
    }

    list.appendChild(row);
  });
}

function getTeacherFilters() {
  var search = document.getElementById("searchUser");
  var status = document.getElementById("filterStatus");
  var room = document.getElementById("filterRoom");

  return {
    search: search ? search.value.trim().toLowerCase() : "",
    status: status ? status.value : "all",
    room: room ? room.value : "all"
  };
}

function matchesTeacherFilter(b, filters) {
  if (filters.search !== "" && String(b.username || "").toLowerCase().indexOf(filters.search) === -1) {
    return false;
  }
  if (filters.status !== "all" && b.approval !== filters.status) {
    return false;
  }
  if (filters.room !== "all" && b.room !== filters.room) {
    return false;
  }
  return true;
}

var sortSelect = document.getElementById("sortBy");
if (sortSelect) {
  sortSelect.addEventListener("change", approveBookings);
}

function approveBookings() {
  var bookings = JSON.parse(localStorage.getItem("bookings"));
  if (!Array.isArray(bookings)) {
    bookings = [];
  }

  var filters = getTeacherFilters();
  var filtered = bookings.filter(function (b) {
    return matchesTeacherFilter(b, filters);
  });

  var sortSelect = document.getElementById("sortBy");
  var sortBy = sortSelect ? sortSelect.value : "date-asc";
  filtered = sortBookings(filtered, sortBy);

  var current = filtered.filter(function (b) {
    return !isPastDate(b.date);
  });

  var past = filtered.filter(function (b) {
    return isPastDate(b.date);
  });

  fillTeacherTable("currentList", current, bookings, true);
  fillTeacherTable("pastList", past, bookings, false);
}

var applyBtn = document.getElementById("applyFilter");
if (applyBtn) {
  applyBtn.addEventListener("click", approveBookings);
}

var clearBtn = document.getElementById("clearFilter");
if (clearBtn) {
  clearBtn.addEventListener("click", function () {
    document.getElementById("searchUser").value = "";
    document.getElementById("filterStatus").value = "all";
    document.getElementById("filterRoom").value = "all";

    var sortSelect = document.getElementById("sortBy");
    if (sortSelect) {
      sortSelect.value = "date-asc";
    }

    approveBookings();
  });
}

var searchBox = document.getElementById("searchUser");
if (searchBox) {
  searchBox.addEventListener("input", approveBookings);
}

if (document.getElementById("currentList") || document.getElementById("pastList")) {
  approveBookings();
}

function approveAll() {
  var bookings = JSON.parse(localStorage.getItem("bookings")) || [];
  if (!Array.isArray(bookings)) {
    bookings = [];
  }

  bookings.forEach(function (b) {
    if (b.approval === "pending") {
      b.approval = "approved";
    }
  });

  localStorage.setItem("bookings", JSON.stringify(bookings));

  if (typeof showAllBookings === "function") {
    showAllBookings();
  } else if (typeof showMyBookings === "function") {
    showMyBookings();
  } else {
    location.reload();
  }
}

var approveAllBtn = document.getElementById("approveAll");
if (approveAllBtn) {
  approveAllBtn.addEventListener("click", function () {
    approveAll();
  });
}