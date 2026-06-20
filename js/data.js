// Initial data structure if localStorage is empty
const defaultData = {
    content: {
        heroTitle: 'مرحباً بك في منصة الإبداع العلمي',
        heroDesc: 'انا بشاره اسعد عمري 14 عام هدفي توصيل المعلومه لكل باسهل طريقه ممكنه في ماده العلوم',
        lessonsTitle: 'الحصص المسجلة',
        lessonsDesc: 'تصفح وشاهد أحدث الحصص المرفوعة على المنصة.',
        examsTitle: 'الامتحانات المتاحة',
        examsDesc: 'اختبر معلوماتك من خلال الامتحانات المتوفرة أدناه.',
        resultsTitle: 'لوحة الشرف والنتائج',
        resultsDesc: 'شاهد نتائج امتحانات الطلاب الأخيرة.',
        contactTitle: 'تواصل معنا',
        contactDesc: 'نسعد بتواصلكم معنا والإجابة على كافة استفساراتكم.'
    },
    lessons: [
        { id: 1, title: 'الدرس الأول: مقدمة في علم الأحياء', description: 'شرح أساسيات علم الأحياء وتصنيف الكائنات الحية.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' },
        { id: 2, title: 'الدرس الثاني: الخلية النباتية والحيوانية', description: 'مقارنة بين تركيب الخلية النباتية والخلية الحيوانية.', videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ' }
    ],
    exams: [
        { id: 1, title: 'اختبار الشهر الأول', description: 'اختبار شامل في الوحدة الأولى.', questions: [
            { type: 'mcq', q: 'ما هي وحدة البناء الأساسية للكائن الحي؟', options: ['الذرة', 'الخلية', 'النسيج'], answer: 1 },
            { type: 'mcq', q: 'أي من التالي يوجد في الخلية النباتية فقط؟', options: ['النواة', 'الجدار الخلوي', 'الميتوكندريا'], answer: 1 }
        ]}
    ],
    results: [],
    pendingResults: [],
    messages: []
};

// Initialize DB
function initDB() {
    if (!localStorage.getItem('beshara_db')) {
        localStorage.setItem('beshara_db', JSON.stringify(defaultData));
    }
}

// Get all data
function getDB() {
    initDB();
    return JSON.parse(localStorage.getItem('beshara_db'));
}

// Save all data
function saveDB(data) {
    localStorage.setItem('beshara_db', JSON.stringify(data));
}

// --- Lessons CRUD ---
function getLessons() {
    return getDB().lessons;
}

function addLesson(lesson) {
    const data = getDB();
    lesson.id = Date.now();
    data.lessons.push(lesson);
    saveDB(data);
}

function updateLesson(id, updatedLesson) {
    const data = getDB();
    const index = data.lessons.findIndex(l => l.id == id);
    if (index !== -1) {
        data.lessons[index] = { ...data.lessons[index], ...updatedLesson };
        saveDB(data);
    }
}

function deleteLesson(id) {
    const data = getDB();
    data.lessons = data.lessons.filter(l => l.id != id);
    saveDB(data);
}

// --- Exams CRUD ---
function getExams() {
    return getDB().exams;
}

function getExamById(id) {
    return getExams().find(e => e.id == id);
}

function addExam(exam) {
    const data = getDB();
    exam.id = Date.now();
    data.exams.push(exam);
    saveDB(data);
}

function updateExam(id, updatedExam) {
    const data = getDB();
    const index = data.exams.findIndex(e => e.id == id);
    if (index !== -1) {
        data.exams[index] = { ...data.exams[index], ...updatedExam };
        saveDB(data);
    }
}

function deleteExam(id) {
    const data = getDB();
    data.exams = data.exams.filter(e => e.id != id);
    saveDB(data);
}

// --- Content (CMS) ---
function getContent() {
    const data = getDB();
    if (!data.content) {
        data.content = defaultData.content;
        saveDB(data);
    }
    return data.content;
}

function updateContent(newContent) {
    const data = getDB();
    data.content = { ...data.content, ...newContent };
    saveDB(data);
}

// --- Results (Approved) ---
function getResults() {
    return getDB().results;
}

function addResult(result) {
    const data = getDB();
    result.id = Date.now();
    result.date = new Date().toLocaleDateString('ar-EG');
    data.results.push(result);
    saveDB(data);
}

// --- Pending Results (To be manually graded) ---
function getPendingResults() {
    const data = getDB();
    return data.pendingResults || [];
}

function addPendingResult(result) {
    const data = getDB();
    if (!data.pendingResults) data.pendingResults = [];
    result.id = Date.now();
    result.date = new Date().toLocaleDateString('ar-EG');
    data.pendingResults.push(result);
    saveDB(data);
}

function removePendingResult(id) {
    const data = getDB();
    if (!data.pendingResults) return;
    data.pendingResults = data.pendingResults.filter(r => r.id != id);
    saveDB(data);
}

// --- Messages ---
function getMessages() {
    const data = getDB();
    return data.messages || [];
}

function addMessage(msg) {
    const data = getDB();
    if (!data.messages) data.messages = [];
    msg.id = Date.now();
    msg.date = new Date().toLocaleDateString('ar-EG');
    data.messages.push(msg);
    saveDB(data);
}

function deleteMessage(id) {
    const data = getDB();
    if (!data.messages) return;
    data.messages = data.messages.filter(m => m.id != id);
    saveDB(data);
}
