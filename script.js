document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('angleCanvas');
    const ctx = canvas.getContext('2d');
    const angleDisplay = document.getElementById('angleValue');
    const quadrantLabel = document.getElementById('quadrantLabel');
    const directionText = document.getElementById('directionText');
    const coterminalCalc = document.getElementById('coterminalCalc');
    const posModeBtn = document.getElementById('posModeBtn');
    const negModeBtn = document.getElementById('negModeBtn');

    let centerX = canvas.width / 2;
    let centerY = canvas.height / 2;
    let radius = 140;
    let currentAngle = 45; // Initial angle in degrees (Standard Position)
    let isDragging = false;
    let mode = 'positive'; // 'positive' or 'negative'

    // Colors
    const colors = {
        axis: '#64748b', // Darker gray for better visibility
        initial: '#2563eb', // Blue
        terminal: '#ef4444', // Red
        arc: 'rgba(16, 185, 129, 0.2)', // Greenish
        arcBorder: '#10b981',
        text: '#1e293b',
        gray: '#475569', // Darker text gray
        accent: '#f59e0b'
    };

    // Initialize
    updateUI();
    draw();

    // Event Listeners
    canvas.addEventListener('mousedown', startDrag);
    canvas.addEventListener('mousemove', drag);
    canvas.addEventListener('mouseup', endDrag);
    canvas.addEventListener('mouseleave', endDrag);

    // Touch support
    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        startDrag(e.touches[0]);
    });
    canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        drag(e.touches[0]);
    });
    canvas.addEventListener('touchend', endDrag);

    // Global Mode Setter
    window.setMode = function (newMode) {
        mode = newMode;
        if (mode === 'positive') {
            posModeBtn.classList.add('active');
            negModeBtn.classList.remove('active');
        } else {
            posModeBtn.classList.remove('active');
            negModeBtn.classList.add('active');
        }
        updateUI();
        draw();
    };

    function startDrag(e) {
        isDragging = true;
        drag(e);
    }

    function drag(e) {
        if (!isDragging) return;

        const rect = canvas.getBoundingClientRect();

        // Calculate scale factors (Internal Resolution / Display Size)
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const canvasX = (e.clientX - rect.left) * scaleX;
        const canvasY = (e.clientY - rect.top) * scaleY;

        // Convert to Math Coordinates (Center is 0,0, Y goes UP)
        const mathX = canvasX - centerX;
        const mathY = centerY - canvasY; // Invert Y

        // Calculate angle in degrees (Standard Position: CCW from X-axis)
        let angleRad = Math.atan2(mathY, mathX);
        let angleDeg = angleRad * (180 / Math.PI);

        // Math.atan2 returns -180 to 180
        // 0 to 180 is Top half (CCW)
        // 0 to -180 is Bottom half (CW)

        // Normalize to 0-360 for easier handling
        if (angleDeg < 0) angleDeg += 360;

        currentAngle = angleDeg;
        updateUI();
        draw();
    }

    function endDrag() {
        isDragging = false;
    }

    function updateUI() {
        let displayAngle = currentAngle;

        // Adjust for mode
        if (mode === 'negative') {
            // In negative mode, we display the negative coterminal angle
            // e.g. 300 deg -> -60 deg
            if (displayAngle > 0) displayAngle -= 360;
            if (displayAngle === -360) displayAngle = 0;
        }

        // Round for display
        displayAngle = Math.round(displayAngle);

        // Update Text
        angleDisplay.textContent = `${displayAngle}°`;

        // Determine Quadrant
        let normAngle = currentAngle % 360;
        if (normAngle < 0) normAngle += 360;

        let quad = '';
        // Use small epsilon for float comparison if needed, but integers are fine here usually
        if (normAngle > 0 && normAngle < 90) quad = 'الربع الأول';
        else if (normAngle > 90 && normAngle < 180) quad = 'الربع الثاني';
        else if (normAngle > 180 && normAngle < 270) quad = 'الربع الثالث';
        else if (normAngle > 270 && normAngle < 360) quad = 'الربع الرابع';
        else if (Math.abs(normAngle - 0) < 0.1 || Math.abs(normAngle - 360) < 0.1) quad = 'محور السينات الموجب';
        else if (Math.abs(normAngle - 90) < 0.1) quad = 'محور الصادات الموجب';
        else if (Math.abs(normAngle - 180) < 0.1) quad = 'محور السينات السالب';
        else if (Math.abs(normAngle - 270) < 0.1) quad = 'محور الصادات السالب';

        quadrantLabel.textContent = quad;

        // Direction Text
        if (directionText) {
            if (mode === 'positive') {
                directionText.textContent = 'عكس عقارب الساعة';
                directionText.style.color = colors.arcBorder;
            } else {
                directionText.textContent = 'مع عقارب الساعة';
                directionText.style.color = colors.accent;
            }
        }

        // Coterminal Calc
        // If positive mode: show negative coterminal
        // If negative mode: show positive coterminal
        if (coterminalCalc) {
            let coterminal;
            if (mode === 'positive') {
                coterminal = displayAngle - 360;
                coterminalCalc.textContent = `${displayAngle}° - 360° = ${coterminal}°`;
            } else {
                coterminal = displayAngle + 360;
                coterminalCalc.textContent = `${displayAngle}° + 360° = ${coterminal}°`;
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Grid
        drawGrid();

        // Draw Angle Arc
        drawArc();

        // Draw Initial Side (Fixed at 0 degrees)
        drawRay(0, colors.initial, false);

        // Draw Terminal Side (Current Angle)
        drawRay(currentAngle, colors.terminal, true);

        // Draw Vertex
        ctx.beginPath();
        ctx.arc(centerX, centerY, 6, 0, Math.PI * 2);
        ctx.fillStyle = colors.text;
        ctx.fill();
    }

    function drawGrid() {
        ctx.strokeStyle = colors.axis;
        ctx.lineWidth = 2;

        // X Axis
        ctx.beginPath();
        ctx.moveTo(20, centerY);
        ctx.lineTo(canvas.width - 20, centerY);
        ctx.stroke();

        // Y Axis
        ctx.beginPath();
        ctx.moveTo(centerX, 20);
        ctx.lineTo(centerX, canvas.height - 20);
        ctx.stroke();

        // Labels
        ctx.fillStyle = colors.gray;
        ctx.font = '12px Cairo';
        ctx.fillText('x', canvas.width - 15, centerY + 15);
        ctx.fillText('y', centerX + 10, 15);
    }

    function drawRay(angleDeg, color, isTerminal) {
        // Convert Math Angle to Canvas Angle
        // Math: CCW from X. Canvas: CW from X (with inverted Y).
        // Actually: Canvas 0 is Right. Canvas 90 is Down.
        // Math 0 is Right. Math 90 is Up.
        // So Canvas Angle = - Math Angle

        const angleRad = -angleDeg * (Math.PI / 180);

        const endX = centerX + Math.cos(angleRad) * radius;
        const endY = centerY + Math.sin(angleRad) * radius;

        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Arrow head / Handle
        if (isTerminal) {
            ctx.beginPath();
            ctx.arc(endX, endY, 10, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.stroke();
        } else {
            // Arrow for initial side
            // ...
        }
    }

    function drawArc() {
        // Draw arc from 0 to currentAngle
        const angleRad = -currentAngle * (Math.PI / 180);

        ctx.beginPath();

        if (mode === 'positive') {
            // Draw CCW from 0 to angle
            ctx.arc(centerX, centerY, 40, 0, angleRad, true);
        } else {
            // Draw CW from 0 to angle
            ctx.arc(centerX, centerY, 40, 0, angleRad, false);
        }

        ctx.fillStyle = colors.arc;
        ctx.fill();
        ctx.strokeStyle = colors.arcBorder;
        ctx.stroke();
    }

    // Advanced Calculator Logic
    const calcBtn = document.getElementById('calcBtn');
    const calcInput = document.getElementById('calcInput');
    const calcResult = document.getElementById('calcResult');
    const resQuad = document.getElementById('resQuad');
    const resRotations = document.getElementById('resRotations');
    const resCoterm = document.getElementById('resCoterm');

    if (calcBtn) {
        calcBtn.addEventListener('click', calculateAngle);
    }

    function calculateAngle() {
        const inputVal = parseFloat(calcInput.value);

        if (isNaN(inputVal)) {
            alert('الرجاء إدخال رقم صحيح');
            return;
        }

        // Show result box
        calcResult.classList.remove('hidden');

        // 1. Number of Rotations
        const rotations = Math.floor(Math.abs(inputVal) / 360);
        resRotations.textContent = rotations;

        // 2. Coterminal Angle (Smallest Positive Measure)
        let coterm = inputVal % 360;
        if (coterm < 0) coterm += 360;

        // Fix -0
        if (coterm === 360) coterm = 0;

        resCoterm.textContent = `${parseFloat(coterm.toFixed(2))}°`;

        // 3. Quadrant
        let quad = '';
        const epsilon = 0.01;

        if (Math.abs(coterm - 0) < epsilon || Math.abs(coterm - 360) < epsilon ||
            Math.abs(coterm - 90) < epsilon ||
            Math.abs(coterm - 180) < epsilon ||
            Math.abs(coterm - 270) < epsilon) {
            quad = 'زاوية محورية';
        }
        else if (coterm > 0 && coterm < 90) quad = 'الربع الأول';
        else if (coterm > 90 && coterm < 180) quad = 'الربع الثاني';
        else if (coterm > 180 && coterm < 270) quad = 'الربع الثالث';
        else if (coterm > 270 && coterm < 360) quad = 'الربع الرابع';

        resQuad.textContent = quad;
    }

    // Quiz Logic
    const quizData = [
        {
            question: "ما هي الزاوية التي تكافئ 30°؟",
            options: ["390°", "330°", "150°", "-30°"],
            correct: 0
        },
        {
            question: "في أي ربع تقع الزاوية -120°؟",
            options: ["الربع الأول", "الربع الثاني", "الربع الثالث", "الربع الرابع"],
            correct: 2
        },
        {
            question: "إذا كان الضلع النهائي ينطبق على محور الصادات السالب، فإن الزاوية تساوي:",
            options: ["90°", "180°", "270°", "360°"],
            correct: 2
        },
        {
            question: "الزاوية الموجهة في الوضع القياسي يجب أن يكون رأسها عند:",
            options: ["نقطة الأصل", "محور السينات", "محور الصادات", "أي نقطة"],
            correct: 0
        },
        {
            question: "عدد الدورات الكاملة في الزاوية 750° هو:",
            options: ["1", "2", "3", "0"],
            correct: 1
        }
    ];

    let currentQuestion = 0;
    let score = 0;
    let quizCompleted = false;

    const questionText = document.getElementById('questionText');
    const optionsGrid = document.getElementById('optionsGrid');
    const nextQuestionBtn = document.getElementById('nextQuestionBtn');
    const scoreValue = document.getElementById('scoreValue');

    function loadQuiz() {
        if (!questionText) return;

        const currentQuizData = quizData[currentQuestion];
        questionText.textContent = `السؤال ${currentQuestion + 1}: ${currentQuizData.question}`;

        optionsGrid.innerHTML = '';

        currentQuizData.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.classList.add('option-btn');
            button.textContent = option;
            button.onclick = () => checkAnswer(index, button);
            optionsGrid.appendChild(button);
        });

        nextQuestionBtn.classList.add('hidden');
    }

    function checkAnswer(selectedIndex, button) {
        if (quizCompleted) return;

        const buttons = optionsGrid.querySelectorAll('.option-btn');
        buttons.forEach(btn => btn.disabled = true);

        const correctIndex = quizData[currentQuestion].correct;

        if (selectedIndex === correctIndex) {
            button.classList.add('correct');
            score++;
            scoreValue.textContent = score;
        } else {
            button.classList.add('wrong');
            buttons[correctIndex].classList.add('correct');
        }

        if (currentQuestion < quizData.length - 1) {
            nextQuestionBtn.classList.remove('hidden');
        } else {
            nextQuestionBtn.textContent = "إعادة الاختبار";
            nextQuestionBtn.classList.remove('hidden');
            nextQuestionBtn.onclick = resetQuiz;
            quizCompleted = true;
        }
    }

    if (nextQuestionBtn) {
        nextQuestionBtn.addEventListener('click', () => {
            if (quizCompleted) {
                resetQuiz();
            } else {
                currentQuestion++;
                loadQuiz();
            }
        });
    }

    function resetQuiz() {
        currentQuestion = 0;
        score = 0;
        if (scoreValue) scoreValue.textContent = 0;
        quizCompleted = false;
        if (nextQuestionBtn) {
            nextQuestionBtn.textContent = "السؤال التالي";
            nextQuestionBtn.onclick = () => {
                currentQuestion++;
                loadQuiz();
            };
        }
        loadQuiz();
    }

    // Initialize Quiz
    loadQuiz();
});
