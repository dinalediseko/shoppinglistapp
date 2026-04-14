import { initializeApp } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-app.js"
import { getDatabase, ref, push, onValue, update } from "https://www.gstatic.com/firebasejs/9.15.0/firebase-database.js"
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged } 
from "https://www.gstatic.com/firebasejs/9.15.0/firebase-auth.js"

// 🔥 YOUR CONFIG (make sure databaseURL is included)
const firebaseConfig = {
  apiKey: "AIzaSyCV4-Qx3jDmFmSx4BU8bq-j7MfR-hhSTUk",
  authDomain: "slapp-ed.firebaseapp.com",
  databaseURL: "https://slapp-ed-default-rtdb.europe-west1.firebasedatabase.app/", // ✅ MUST EXIST
  projectId: "slapp-ed",
  storageBucket: "slapp-ed.firebasestorage.app",
  messagingSenderId: "707153744912",
  appId: "1:707153744912:web:247948827b6026bcb72695"
}

const app = initializeApp(firebaseConfig)
const database = getDatabase(app)
const auth = getAuth(app)

// 🔐 ELEMENTS
const emailEl = document.getElementById("email")
const passwordEl = document.getElementById("password")
const signupBtn = document.getElementById("signup-btn")
const loginBtn = document.getElementById("login-btn")

const appSection = document.getElementById("app-section")

const inputFieldEl = document.getElementById("input-field")
const addButtonEl = document.getElementById("add-button")
const shoppingListEl = document.getElementById("shopping-list")
const categoryEl = document.getElementById("category")

let currentUser = null
let shoppingListRef = null

// 🔐 AUTH
signupBtn.addEventListener("click", () => {
    if (!emailEl.value || !passwordEl.value) {
        alert("Please enter email and password")
        return
    }

    createUserWithEmailAndPassword(auth, emailEl.value, passwordEl.value)
        .catch(err => alert(err.message))
})


loginBtn.addEventListener("click", () => {
    if (!emailEl.value || !passwordEl.value) {
        alert("Please enter email and password")
        return
    }

    createUserWithEmailAndPassword(auth, emailEl.value, passwordEl.value)
        .catch(err => alert(err.message))
})

// 👤 AUTH STATE
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user

        appSection.style.display = "block"

        shoppingListRef = ref(database, `users/${user.uid}/shoppingList`)

        loadItems()
    } else {
        appSection.style.display = "none"
    }
})

// ➕ ADD ITEM
addButtonEl.addEventListener("click", addItem)

function addItem() {
    let inputValue = inputFieldEl.value.trim()

    if (inputValue === "") return

    push(shoppingListRef, {
        name: inputValue,
        category: categoryEl.value,
        bought: false
    })

    inputFieldEl.value = ""
}

// 📡 LOAD ITEMS
function loadItems() {
    onValue(shoppingListRef, function (snapshot) {
        if (snapshot.exists()) {
            let itemsArray = Object.entries(snapshot.val())

            shoppingListEl.innerHTML = ""

            for (let i = 0; i < itemsArray.length; i++) {
                appendItem(itemsArray[i])
            }
        } else {
            shoppingListEl.innerHTML = "No items yet..."
        }
    })
}

// 🧱 RENDER ITEM
function appendItem(item) {
    let itemID = item[0]
    let itemData = item[1]

    let li = document.createElement("li")

    li.textContent = `${itemData.name} (${itemData.category})`

    if (itemData.bought) {
        li.style.textDecoration = "line-through"
        li.style.opacity = "0.5"
    }

    li.addEventListener("click", () => {
        let itemRef = ref(database, `users/${currentUser.uid}/shoppingList/${itemID}`)

        update(itemRef, {
            bought: !itemData.bought
        })
    })

    shoppingListEl.append(li)
}
