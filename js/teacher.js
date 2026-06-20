document.addEventListener('DOMContentLoaded', () => {
    // Check Auth
    if (sessionStorage.getItem('teacherAuth') !== 'true') {
        alert('غير مصرح لك بالدخول. الرجاء تسجيل الدخول أولاً.');
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('logout-btn').addEventListener('click', () => {
        sessionStorage.removeItem('teacherAuth');
        window.location.href = 'index.html';
    });

    // Tab Navigation
    const tabs = document.querySelectorAll('.tab-btn');
    const sections = document.querySelectorAll('.panel-section');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(tab.dataset.target).classList.add('active');
        });
    });

    // Initialize UI
    renderTeacherLessons();
    renderTeacherExams();
    renderTeacherResults();
    renderPendingResults();
    renderMessages();
    setupCMSForm();

    // Setup Forms
    setupLessonForm();
    setupExamForm();
});

// --- Lessons Management ---
function renderTeacherLessons() {
    const list = document.getElementById('lessons-list');
    const lessons = getLessons();
    
    if (lessons.length === 0) {
        list.innerHTML = '<tr><td colspan="4" style="text-align:center;">لا توجد حصص.</td></tr>';
        return;
    }

    list.innerHTML = lessons.map(l => `
        <tr>
            <td>${l.id}</td>
            <td>${l.title}</td>
            <td>
                <button class="btn" onclick="deleteLessonHandler(${l.id})" style="padding: 0.25rem 0.5rem; font-size: 0.875rem; background:#cc0000;">حذف</button>
            </td>
        </tr>
    `).join('');
}

function setupLessonForm() {
    const form = document.getElementById('lesson-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('lesson-id').value;
        const title = document.getElementById('lesson-title').value;
        const desc = document.getElementById('lesson-desc').value;
        let url = document.getElementById('lesson-url').value;

        // Auto-convert YouTube URL to embed
        let videoId = '';
        if (url.includes('youtu.be/')) {
            videoId = url.split('youtu.be/')[1].split('?')[0];
        } else if (url.includes('watch?v=')) {
            videoId = url.split('watch?v=')[1].split('&')[0];
        } else if (url.includes('embed/')) {
            videoId = url.split('embed/')[1].split('?')[0];
        }
        
        if (videoId) {
            url = `https://www.youtube.com/embed/${videoId}`;
        }

        if (id) {
            updateLesson(id, { title, description: desc, videoUrl: url });
            alert('تم تعديل الحصة بنجاح');
        } else {
            addLesson({ title, description: desc, videoUrl: url });
            alert('تم إضافة الحصة بنجاح');
        }
        
        form.reset();
        document.getElementById('lesson-id').value = '';
        renderTeacherLessons();
    });
}

window.editLesson = function(id) {
    const lesson = getLessons().find(l => l.id == id);
    if(lesson) {
        document.getElementById('lesson-id').value = lesson.id;
        document.getElementById('lesson-title').value = lesson.title;
        document.getElementById('lesson-desc').value = lesson.description;
        document.getElementById('lesson-url').value = lesson.videoUrl;
    }
};

window.deleteLessonHandler = function(id) {
    if(confirm('هل أنت متأكد من حذف هذه الحصة؟')) {
        deleteLesson(id);
        renderTeacherLessons();
    }
};

// --- Exams Management ---
let currentExamQuestions = [];

function renderTeacherExams() {
    const list = document.getElementById('exams-list');
    const exams = getExams();
    
    if (exams.length === 0) {
        list.innerHTML = '<tr><td colspan="4" style="text-align:center;">لا توجد امتحانات.</td></tr>';
        return;
    }

    list.innerHTML = exams.map(e => `
        <tr>
            <td>${e.id}</td>
            <td>${e.title}</td>
            <td>${e.questions.length} أسئلة</td>
            <td>
                <button class="btn" onclick="deleteExamHandler(${e.id})" style="padding: 0.25rem 0.5rem; font-size: 0.875rem; background:#cc0000;">حذف</button>
            </td>
        </tr>
    `).join('');
}

function renderQuestionsList() {
    const qList = document.getElementById('questions-list');
    qList.innerHTML = currentExamQuestions.map((q, index) => `
        <li style="margin-bottom: 0.5rem; background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center;">
            <span>
                <strong>${index + 1}.</strong> ${q.q}
                <span style="color: var(--text-muted); font-size: 0.85rem; margin-right: 8px;">[${q.type === 'essay' ? 'مقالي' : 'اختياري'} - ${q.marks || 1} درجة]</span>
            </span>
            <button type="button" class="btn btn-outline" style="padding: 2px 8px; font-size: 0.75rem; color: #cc0000; border-color: #cc0000;" onclick="removeQuestion(${index})">حذف</button>
        </li>
    `).join('');
}

window.removeQuestion = function(index) {
    currentExamQuestions.splice(index, 1);
    renderQuestionsList();
};

function setupExamForm() {
    const form = document.getElementById('exam-form');
    const qForm = document.getElementById('question-form');
    const qList = document.getElementById('questions-list');

    // Add question
    document.getElementById('add-q-btn').addEventListener('click', () => {
        const type = document.getElementById('q-type').value;
        const text = document.getElementById('q-text').value.trim();
        const marksInput = document.getElementById('q-marks');
        const marks = parseInt(marksInput ? marksInput.value : '') || 1;
        
        if (!text) {
            alert('يرجى إدخال نص السؤال');
            return;
        }

        if (type === 'mcq') {
            const o1 = document.getElementById('q-opt1').value.trim();
            const o2 = document.getElementById('q-opt2').value.trim();
            const o3 = document.getElementById('q-opt3').value.trim();

            if (!o1 || !o2 || !o3) {
                alert('يرجى تعبئة جميع خيارات السؤال الاختياري (خيار 1، 2، 3)');
                return;
            }

            currentExamQuestions.push({
                type: 'mcq',
                q: text,
                options: [o1, o2, o3],
                marks: marks
            });

            document.getElementById('q-opt1').value = '';
            document.getElementById('q-opt2').value = '';
            document.getElementById('q-opt3').value = '';
        } else {
            currentExamQuestions.push({
                type: 'essay',
                q: text,
                marks: marks
            });
        }

        document.getElementById('q-text').value = '';
        if (marksInput) marksInput.value = '';
        renderQuestionsList();
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('exam-id').value;
        const title = document.getElementById('exam-title').value;
        const desc = document.getElementById('exam-desc').value;

        if(currentExamQuestions.length === 0) {
            alert('يرجى إضافة سؤال واحد على الأقل');
            return;
        }

        if (id) {
            updateExam(id, {
                title,
                description: desc,
                questions: currentExamQuestions
            });
            alert('تم تعديل الامتحان بنجاح');
        } else {
            addExam({
                title,
                description: desc,
                questions: currentExamQuestions
            });
            alert('تم إضافة الامتحان بنجاح');
        }

        resetExamForm();
        renderTeacherExams();
    });
}

window.resetExamForm = function() {
    const form = document.getElementById('exam-form');
    form.reset();
    document.getElementById('exam-id').value = '';
    currentExamQuestions = [];
    renderQuestionsList();
};

window.editExam = function(id) {
    const exam = getExamById(id);
    if(exam) {
        document.getElementById('exam-id').value = exam.id;
        document.getElementById('exam-title').value = exam.title;
        document.getElementById('exam-desc').value = exam.description;
        currentExamQuestions = JSON.parse(JSON.stringify(exam.questions));
        renderQuestionsList();
        
        document.querySelector('.tab-btn[data-target="manage-exams"]').click();
        document.getElementById('exam-form').scrollIntoView({ behavior: 'smooth' });
    }
};

window.deleteExamHandler = function(id) {
    if(confirm('هل أنت متأكد من حذف هذا الامتحان؟')) {
        deleteExam(id);
        renderTeacherExams();
    }
};

// --- Results Management ---
function renderTeacherResults() {
    const list = document.getElementById('teacher-results-list');
    const results = getResults();
    
    if (results.length === 0) {
        list.innerHTML = '<tr><td colspan="6" style="text-align:center;">لا توجد نتائج معتمدة.</td></tr>';
        return;
    }

    list.innerHTML = results.map(r => {
        const percentage = r.percentage !== undefined ? r.percentage : Math.round((r.score / r.total) * 100);
        const isPassed = r.isPassed !== undefined ? r.isPassed : percentage >= 50;
        return `
        <tr>
            <td>${r.date}</td>
            <td>${r.studentName}</td>
            <td>${r.examTitle}</td>
            <td style="color:var(--primary-color); font-weight:bold;">${r.score} / ${r.total}</td>
            <td style="color: ${isPassed ? '#25D366' : '#e50914'}; font-weight: bold;">${isPassed ? 'ناجح' : 'راسب'} (${percentage}%)</td>
            <td>
                <button class="btn btn-outline" style="padding:2px 5px; color:#cc0000; border-color:#cc0000; font-size: 0.8rem;" onclick="deleteResultHandler(${r.id})">حذف</button>
            </td>
        </tr>
    `}).join('');
}

window.deleteResultHandler = function(id) {
    if(confirm('هل أنت متأكد من حذف هذه النتيجة المعتمدة؟')) {
        const data = getDB();
        data.results = data.results.filter(r => r.id != id);
        saveDB(data);
        renderTeacherResults();
    }
};

function renderPendingResults() {
    const container = document.getElementById('pending-results-container');
    const pending = getPendingResults();

    if (pending.length === 0) {
        container.innerHTML = '<p style="text-align:center; color: var(--text-muted); padding: 2rem;"><i class="fas fa-check-circle" style="font-size: 2rem; display: block; margin-bottom: 0.5rem;"></i> لا توجد امتحانات بانتظار التصحيح.</p>';
        return;
    }

    container.innerHTML = pending.map(p => {
        const totalMarks = p.answers.reduce((sum, a) => sum + (a.marks || 1), 0);
        return `
        <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem; border: 1px solid var(--card-border);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; border-bottom: 1px dashed var(--card-border); padding-bottom: 0.75rem;">
                <div>
                    <h4 style="color: var(--primary-color); margin-bottom: 4px;">${p.examTitle}</h4>
                    <span style="color: var(--text-muted); font-size: 0.9rem;"><i class="fas fa-user-graduate"></i> ${p.studentName} &nbsp;|&nbsp; <i class="fas fa-calendar"></i> ${p.date}</span>
                </div>
                <span style="background: rgba(229,9,20,0.15); color: var(--primary-color); padding: 4px 14px; border-radius: 20px; font-size: 0.85rem; font-weight: bold;">⏳ بانتظار التصحيح</span>
            </div>
            <form id="grade-form-${p.id}" onsubmit="submitGrade(event, ${p.id})">
                ${p.answers.map((ans, i) => `
                    <div style="margin-bottom: 1.25rem; background: var(--bg-color); padding: 1rem; border-radius: 6px; border-right: 3px solid var(--card-border);">
                        <p style="margin-bottom: 0.5rem; font-weight: bold;">السؤال ${i+1} ${ans.type === 'essay' ? '<span style="color:var(--text-muted); font-size:0.8rem;">(مقالي)</span>' : '<span style="color:var(--text-muted); font-size:0.8rem;">(اختياري)</span>'}:</p>
                        <p style="margin-bottom: 0.75rem;">${ans.q}</p>
                        ${ans.type === 'mcq' && ans.options ? `<p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 0.75rem;">الخيارات: ${ans.options.map((o,oi) => `<span style="background:rgba(255,255,255,0.07); padding: 2px 8px; border-radius:3px; margin-left:6px;">${oi+1}. ${o}</span>`).join('')}</p>` : ''}
                        <div style="padding: 0.75rem; background: rgba(255,255,255,0.07); border-radius: 4px; margin-bottom: 0.75rem; min-height: 38px; border-right: 3px solid rgba(229,9,20,0.4);">
                            <span style="color: var(--text-muted); font-size: 0.85rem;">إجابة الطالب: </span>
                            <strong>${ans.studentAnswer || '<span style="color:#cc0000; font-style: italic;">لم يجب على هذا السؤال</span>'}</strong>
                        </div>
                        <div style="display: flex; align-items: center; gap: 0.5rem;">
                            <label style="font-size: 0.9rem; white-space: nowrap;">الدرجة المكتسبة:</label>
                            <input type="number" name="score_q${i}" class="form-control" style="width: 80px;" min="0" max="${ans.marks || 1}" placeholder="0" required>
                            <span style="color: var(--text-muted); font-size: 0.9rem;">/ ${ans.marks || 1}</span>
                        </div>
                    </div>
                `).join('')}
                <div class="form-group" style="margin-top: 1.25rem;">
                    <label><i class="fas fa-comment-dots"></i> ملاحظات للطالب (اختياري):</label>
                    <textarea name="teacher_notes" class="form-control" style="min-height: 70px;" placeholder="اكتب ملاحظاتك وتعليقاتك هنا..."></textarea>
                </div>
                <div style="margin-top: 1rem; display: flex; flex-wrap: wrap; gap: 1rem; align-items: center;">
                    <button type="submit" class="btn"><i class="fas fa-check"></i> اعتماد النتيجة ونشرها</button>
                    <button type="button" class="btn btn-outline" style="color: #cc0000; border-color: #cc0000;" onclick="deletePendingResultHandler(${p.id})"><i class="fas fa-times"></i> حذف الامتحان</button>
                    <span style="color: var(--text-muted); font-size: 0.9rem;">مجموع الدرجات الكلي: <strong style="color: #fff;">${totalMarks}</strong></span>
                </div>
            </form>
        </div>
    `}).join('');
}

window.submitGrade = function(e, id) {
    e.preventDefault();
    const form = e.target;
    let totalScore = 0;
    
    const pending = getPendingResults().find(p => p.id == id);
    if (!pending) {
        alert('لم يتم العثور على بيانات الامتحان.');
        return;
    }

    const totalMarks = pending.answers.reduce((sum, a) => sum + (a.marks || 1), 0);

    for (let i = 0; i < pending.answers.length; i++) {
        const scoreInput = form.querySelector(`input[name="score_q${i}"]`);
        if (scoreInput) {
            totalScore += parseInt(scoreInput.value) || 0;
        }
    }

    const notesEl = form.querySelector('textarea[name="teacher_notes"]');
    const notes = notesEl ? notesEl.value.trim() : '';
    const percentage = totalMarks > 0 ? Math.round((totalScore / totalMarks) * 100) : 0;
    const isPassed = percentage >= 50;

    addResult({
        studentName: pending.studentName,
        examTitle: pending.examTitle,
        score: totalScore,
        total: totalMarks,
        percentage: percentage,
        isPassed: isPassed,
        notes: notes
    });

    removePendingResult(id);

    alert('تم اعتماد النتيجة بنجاح وستظهر الآن في صفحة النتائج للطلاب!');
    renderPendingResults();
    renderTeacherResults();
};

window.deletePendingResultHandler = function(id) {
    if(confirm('هل أنت متأكد من حذف إجابات هذا الطالب دون تصحيحها؟')) {
        removePendingResult(id);
        renderPendingResults();
    }
};

// --- Messages Management ---
function renderMessages() {
    const list = document.getElementById('messages-list');
    const messages = getMessages();
    
    if (messages.length === 0) {
        list.innerHTML = '<p style="text-align:center; color: var(--text-muted);">لا توجد رسائل واردة.</p>';
        return;
    }

    list.innerHTML = messages.map(m => `
        <div style="background: rgba(255,255,255,0.05); padding: 1.5rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid var(--card-border);">
            <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed var(--card-border); padding-bottom: 0.5rem; margin-bottom: 1rem;">
                <strong><i class="fas fa-user"></i> ${m.name}</strong>
                <span style="font-size: 0.9rem; color: var(--text-muted);">${m.date}</span>
            </div>
            <p style="margin-bottom: 0.5rem; color: var(--primary-color);"><i class="fas fa-phone"></i> ${m.phone || m.email || 'غير متوفر'}</p>
            <p style="background: var(--bg-color); padding: 1rem; border-radius: 4px; line-height: 1.6;">${m.message}</p>
            
            <div class="reply-section" style="margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed var(--card-border);">
                <p style="color: var(--text-muted); font-size: 0.9rem;"><i class="fas fa-info-circle"></i> الرجاء ارسال الرد عبر الرقم الذي في الاعلي.</p>
            </div>

            <div style="margin-top: 1rem; text-align: left;">
                <button class="btn btn-outline" style="color: #cc0000; border-color: #cc0000; padding: 0.25rem 0.75rem; font-size: 0.9rem;" onclick="deleteMessageHandler(${m.id})"><i class="fas fa-trash"></i> حذف الرسالة</button>
            </div>
        </div>
    `).join('');
}

window.deleteMessageHandler = function(id) {
    if(confirm('هل أنت متأكد من حذف هذه الرسالة؟')) {
        deleteMessage(id);
        renderMessages();
    }
};

// --- CMS Management ---
function setupCMSForm() {
    const form = document.getElementById('cms-form');
    const content = getContent();

    // Populate fields
    Object.keys(content).forEach(key => {
        const el = document.getElementById('cms-' + key);
        if (el) el.value = content[key];
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newContent = {};
        
        Object.keys(content).forEach(key => {
            const el = document.getElementById('cms-' + key);
            if (el) newContent[key] = el.value;
        });

        updateContent(newContent);
        alert('تم تحديث نصوص الموقع بنجاح. ستظهر التعديلات فوراً للزوار.');
    });
}
