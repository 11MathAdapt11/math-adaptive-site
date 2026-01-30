let currentQuestionIndex = 0;
let points = 0;
let user = null;

// LOGIN FUNCTION
function login() {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).then(result => {
    user = result.user;
    document.getElementById("login-section").style.display = "none";
    document.getElementById("quiz-section").style.display = "block";
    document.getElementById("user-info").innerText = `Hello, ${user.displayName}`;
    
    // Load saved points
    const docRef = db.collection("users").doc(user.uid);
    docRef.get().then(doc => {
      if(doc.exists){
        points = doc.data().points || 0;
        currentQuestionIndex = doc.data().currentQuestionIndex || 0;
        updatePoints();
      }
      showQuestion();
    });
    
  }).catch(err => alert(err));
}

// SHOW QUESTION
function showQuestion() {
  const q = questions[currentQuestionIndex];
  const questionText = document.getElementById("question-text");
  const optionsContainer = document.getElementById("options-container");
  const nextBtn = document.getElementById("next-btn");

  questionText.innerText = q.question;
  optionsContainer.innerHTML = "";
  nextBtn.style.display = "none";

  q.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerText = opt;
    btn.onclick = () => checkAnswer(idx, btn);
    optionsContainer.appendChild(btn);
  });
}

// CHECK ANSWER
function checkAnswer(selected, btn) {
  const q = questions[currentQuestionIndex];
  const nextBtn = document.getElementById("next-btn");

  // Disable all options
  document.querySelectorAll(".option-btn").forEach(b => b.disabled = true);

  if(selected === q.answer){
    btn.classList.add("correct");
    points += 2;
    // Adaptive: move to higher difficulty
    if(currentQuestionIndex < questions.length -1) currentQuestionIndex++;
  } else {
    btn.classList.add("wrong");
    points -= 1;
    // Adaptive: move to lower difficulty if possible
    if(currentQuestionIndex > 0) currentQuestionIndex--;
  }

  updatePoints();
  saveProgress();
  nextBtn.style.display = "inline-block";
}

// NEXT QUESTION
function nextQuestion(){
  showQuestion();
}

// UPDATE POINTS DISPLAY
function updatePoints() {
  document.getElementById("points").innerText = `Points: ${points}`;
}

// SAVE USER PROGRESS TO FIRESTORE
function saveProgress() {
  if(user){
    db.collection("users").doc(user.uid).set({
      points: points,
      currentQuestionIndex: currentQuestionIndex
    });
  }
}