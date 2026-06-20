document.addEventListener('DOMContentLoaded', () => {
    
    // Hidden Teacher Login logic
    const teacherTrigger = document.getElementById('teacher-trigger');

    if (teacherTrigger) {
        let teacherModal = document.getElementById('teacher-modal');
        if (!teacherModal) {
            teacherModal = document.createElement('div');
            teacherModal.className = 'modal';
            teacherModal.id = 'teacher-modal';
            teacherModal.innerHTML = `
                <div class="modal-content">
                    <span class="close-btn"><i class="fas fa-times"></i></span>
                    <h2 class="text-primary" style="text-align: center; margin-bottom: 1.5rem;">دخول المعلم</h2>
                    <form id="teacher-login-form">
                        <div class="form-group">
                            <label>كلمة المرور:</label>
                            <input type="password" id="teacher-password" class="form-control" placeholder="أدخل كلمة المرور..." required>
                        </div>
                        <p id="login-error" style="color: #e50914; display: none; margin-bottom: 1rem; text-align: center; font-weight: bold;"></p>
                        <button type="submit" class="btn" style="width: 100%;">دخول</button>
                    </form>
                </div>
            `;
            document.body.appendChild(teacherModal);
        }

        const closeBtn = teacherModal.querySelector('.close-btn');
        const teacherForm = document.getElementById('teacher-login-form');

        teacherTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            teacherModal.classList.add('active');
        });

        closeBtn.addEventListener('click', () => {
            teacherModal.classList.remove('active');
        });

        teacherModal.addEventListener('click', (e) => {
            if (e.target === teacherModal) {
                teacherModal.classList.remove('active');
            }
        });

        if (teacherForm) {
            teacherForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const pwd = document.getElementById('teacher-password').value;
                const errorMsg = document.getElementById('login-error');
                
                // Static password for demo
                if (pwd === 'بشارة اسعد 4') {
                    // Save auth state (in a real app, use sessions/tokens)
                    sessionStorage.setItem('teacherAuth', 'true');
                    window.location.href = 'teacher-panel.html';
                } else {
                    errorMsg.style.display = 'block';
                    errorMsg.textContent = 'كلمة المرور خاطئة!';
                }
            });
        }
    }

    // Apply CMS Content
    const siteContent = getContent();
    document.querySelectorAll('[data-cms]').forEach(el => {
        const key = el.getAttribute('data-cms');
        if (siteContent[key]) {
            el.textContent = siteContent[key];
        }
    });

    // Load active nav link
    const currentPath = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentPath || (currentPath === '' && link.getAttribute('href') === 'index.html')) {
            link.classList.add('active');
        }
    });

    // Render logic based on page
    if (document.getElementById('lessons-container')) {
        renderLessons();
    }
    if (document.getElementById('exams-container')) {
        renderExams();
    }
    if (document.getElementById('exam-taking-container')) {
        renderActiveExam();
    }
    if (document.getElementById('results-container')) {
        renderStudentResults();
    }
});

// Render Lessons for Visitor
function renderLessons() {
    const container = document.getElementById('lessons-container');
    const lessons = getLessons();
    
    if (lessons.length === 0) {
        container.innerHTML = '<p style="text-align:center; grid-column: 1/-1;">لا توجد حصص متاحة حالياً.</p>';
        return;
    }

    container.innerHTML = lessons.map(lesson => `
        <div class="card" style="padding: 2rem;">
            <h3 class="card-title" style="font-size: 1.5rem; margin-bottom: 1rem;">${lesson.title}</h3>
            <p class="card-body" style="font-size: 1.1rem; margin-bottom: 1.5rem;">${lesson.description}</p>
            <div class="video-container">
                <iframe src="${lesson.videoUrl}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
        </div>
    `).join('');
}

// Render Exams for Visitor
function renderExams() {
    const container = document.getElementById('exams-container');
    const exams = getExams();

    if (exams.length === 0) {
        container.innerHTML = '<p style="text-align:center; grid-column: 1/-1;">لا توجد امتحانات متاحة حالياً.</p>';
        return;
    }

    container.innerHTML = exams.map(exam => `
        <div class="card">
            <h3 class="card-title">${exam.title}</h3>
            <p class="card-body">${exam.description}</p>
            <a href="#" class="btn start-exam-btn" data-id="${exam.id}">ابدأ الامتحان</a>
        </div>
    `).join('');

    // Attach exam handlers (simulation)
    document.querySelectorAll('.start-exam-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = e.target.getAttribute('data-id');
            startExam(id);
        });
    });
}

function startExam(id) {
    const exam = getExamById(id);
    if(!exam) return;

    // Create modal if it doesn't exist
    let nameModal = document.getElementById('name-modal');
    if (!nameModal) {
        nameModal = document.createElement('div');
        nameModal.className = 'modal';
        nameModal.id = 'name-modal';
        nameModal.innerHTML = `
            <div class="modal-content">
                <span class="close-btn" onclick="document.getElementById('name-modal').classList.remove('active')"><i class="fas fa-times"></i></span>
                <h2 class="text-primary" style="text-align: center; margin-bottom: 1.5rem;">تأكيد الدخول للامتحان</h2>
                <div class="form-group">
                    <label>الاسم الثلاثي (إجباري):</label>
                    <input type="text" id="student-name-input" class="form-control" placeholder="أدخل اسمك هنا..." required>
                </div>
                <button id="submit-name-btn" class="btn" style="width: 100%;">بدء الامتحان</button>
            </div>
        `;
        document.body.appendChild(nameModal);
    }

    const nameInput = document.getElementById('student-name-input');
    nameInput.value = '';
    nameModal.classList.add('active');

    // Remove old listeners to prevent multiple triggers
    const submitBtn = document.getElementById('submit-name-btn');
    const newSubmitBtn = submitBtn.cloneNode(true);
    submitBtn.parentNode.replaceChild(newSubmitBtn, submitBtn);

    newSubmitBtn.addEventListener('click', () => {
        const studentName = nameInput.value.trim();
        if(!studentName) {
            alert('يرجى إدخال اسمك أولاً!');
            return;
        }

        nameModal.classList.remove('active');

        // Save exam session info
        sessionStorage.setItem('activeExamId', exam.id);
        sessionStorage.setItem('activeStudentName', studentName);
        
        // Open the exam page
        window.location.href = 'take-exam.html';
    });
}

// Render the active exam in take-exam.html
function renderActiveExam() {
    const examId = sessionStorage.getItem('activeExamId');
    const studentName = sessionStorage.getItem('activeStudentName');
    
    if (!examId || !studentName) {
        alert('حدث خطأ، يرجى بدء الامتحان من صفحة الامتحانات.');
        window.location.href = 'exams.html';
        return;
    }
    
    const exam = getExamById(examId);
    if (!exam) {
        window.location.href = 'exams.html';
        return;
    }

    const container = document.getElementById('exam-taking-container');
    
    let html = `<h2 class="text-primary" style="margin-bottom: 0.5rem; border-right: 5px solid var(--primary-color); padding-right: 15px;">${exam.title}</h2>`;
    html += `<p style="color: var(--text-muted); margin-bottom: 2rem; padding-right: 20px;">الطالب: <strong style="color: white;">${studentName}</strong></p>`;
    
    html += `<form id="active-exam-form">`;
    exam.questions.forEach((q, qIndex) => {
        html += `
            <div class="card" style="margin-bottom: 1.5rem; padding: 2rem;">
                <h3 style="margin-bottom: 1.5rem; font-size: 1.2rem;">السؤال ${qIndex + 1}: ${q.q}</h3>
                <div style="display: flex; flex-direction: column; gap: 1rem;">
        `;
        q.options = q.options || []; // Ensure options array exists
        
        if (q.type === 'mcq' || q.options.length > 0) {
            q.options.forEach((opt, oIndex) => {
                html += `
                    <label style="cursor: pointer; display: flex; align-items: center; gap: 10px; font-size: 1.1rem; padding: 0.5rem; background: rgba(255,255,255,0.05); border-radius: 4px; transition: background 0.3s ease;">
                        <input type="radio" name="q${qIndex}" value="${oIndex}" style="width: 18px; height: 18px;" required>
                        ${opt}
                    </label>
                `;
            });
        } else {
            // Essay question
            html += `
                <textarea name="q${qIndex}" class="form-control" style="min-height: 100px;" placeholder="اكتب إجابتك هنا..." required></textarea>
            `;
        }
        
        html += `</div></div>`;
    });
    
    html += `<button type="submit" class="btn" style="width: 100%; margin-top: 1rem; padding: 1rem; font-size: 1.2rem;">إنهاء الامتحان وتأكيد الإجابات</button>`;
    html += `</form>`;
    
    container.innerHTML = html;
    
    // Add hover effects for labels dynamically
    const labels = container.querySelectorAll('label');
    labels.forEach(lbl => {
        lbl.addEventListener('mouseover', () => lbl.style.background = 'rgba(229, 9, 20, 0.1)');
        lbl.addEventListener('mouseout', () => lbl.style.background = 'rgba(255,255,255,0.05)');
    });

    document.getElementById('active-exam-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        let answers = [];
        exam.questions.forEach((q, qIndex) => {
            if (q.type === 'mcq' || (q.options && q.options.length > 0)) {
                const selected = document.querySelector(`input[name="q${qIndex}"]:checked`);
                answers.push({
                    q: q.q,
                    type: 'mcq',
                    options: q.options || [],
                    marks: q.marks || 1,
                    studentAnswer: selected ? q.options[parseInt(selected.value)] : null
                });
            } else {
                const textAnswer = document.querySelector(`textarea[name="q${qIndex}"]`);
                answers.push({
                    q: q.q,
                    type: 'essay',
                    marks: q.marks || 1,
                    studentAnswer: textAnswer ? textAnswer.value.trim() : null
                });
            }
        });
        
        addPendingResult({
            studentName: studentName,
            examTitle: exam.title,
            answers: answers
        });
        
        alert(`✅ تم استلام إجاباتك بنجاح يا ${studentName}!\n\nستظهر نتيجتك في صفحة النتائج بعد مراجعة المعلم وتصحيح الامتحان.`);
        
        sessionStorage.removeItem('activeExamId');
        sessionStorage.removeItem('activeStudentName');
        window.location.href = 'results.html';
    });
}

// Render Results for Students (General view)
function renderStudentResults() {
    const container = document.getElementById('results-container');
    const results = getResults();

    if (results.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--text-muted); padding: 3rem 0;"><i class="fas fa-clock" style="font-size: 2.5rem; display: block; margin-bottom: 1rem; color: var(--primary-color);"></i> لا توجد نتائج معتمدة حتى الآن.<br><small style="font-size: 0.9rem; margin-top: 0.5rem; display: block;">ستظهر هنا بعد تصحيح الامتحانات من قبل المعلم.</small></p>';
        return;
    }

    container.innerHTML = results.map(r => {
        const percentage = r.percentage !== undefined ? r.percentage : Math.round((r.score / r.total) * 100);
        const isPassed = r.isPassed !== undefined ? r.isPassed : percentage >= 50;
        const statusText = isPassed ? '✅ ناجح' : '❌ راسب';
        const statusColor = isPassed ? '#25D366' : '#e50914';
        const statusBg = isPassed ? 'rgba(37, 211, 102, 0.1)' : 'rgba(229, 9, 20, 0.1)';

        return `
        <div class="card" style="margin-bottom: 1.25rem; padding: 1.5rem;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
                <div>
                    <h3 style="color: var(--primary-color); margin-bottom: 0.4rem;"><i class="fas fa-user-graduate"></i> ${r.studentName}</h3>
                    <p style="color: var(--text-muted); font-size: 0.95rem;"><i class="fas fa-file-alt"></i> ${r.examTitle}</p>
                    <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.25rem;"><i class="fas fa-calendar"></i> ${r.date}</p>
                </div>
                <div style="text-align: left; min-width: 120px;">
                    <div style="font-size: 1.75rem; font-weight: bold; color: #fff; line-height: 1;">${r.score} <span style="font-size: 1rem; color: var(--text-muted);">/ ${r.total}</span></div>
                    <div style="color: var(--text-muted); font-size: 0.9rem; margin: 0.25rem 0;">${percentage}%</div>
                    <div style="background: ${statusBg}; color: ${statusColor}; font-weight: bold; font-size: 1rem; padding: 4px 12px; border-radius: 20px; display: inline-block; margin-top: 0.25rem;">${statusText}</div>
                </div>
            </div>
            ${r.notes ? `
            <div style="margin-top: 1rem; padding: 0.75rem 1rem; background: rgba(255,255,255,0.05); border-radius: 6px; border-right: 3px solid var(--primary-color);">
                <p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 0.25rem;"><i class="fas fa-comment-dots"></i> ملاحظات المعلم:</p>
                <p style="font-size: 0.95rem;">${r.notes}</p>
            </div>` : ''}
        </div>
        `;
    }).join('');
}
