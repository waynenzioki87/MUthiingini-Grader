let subjects = [];
let studentInfo = { name: '', class: '', year: '' };
let isDarkMode = false;

function getGrade(score) {
    if (score >= 80) return { grade: 'A', points: 12 };
    if (score >= 75) return { grade: 'A-', points: 11 };
    if (score >= 70) return { grade: 'B+', points: 10 };
    if (score >= 65) return { grade: 'B', points: 9 };
    if (score >= 60) return { grade: 'B-', points: 8 };
    if (score >= 55) return { grade: 'C+', points: 7 };
    if (score >= 50) return { grade: 'C', points: 6 };
    if (score >= 45) return { grade: 'C-', points: 5 };
    if (score >= 40) return { grade: 'D+', points: 4 };
    if (score >= 35) return { grade: 'D', points: 3 };
    if (score >= 30) return { grade: 'D-', points: 2 };
    return { grade: 'E', points: 1 };
}

function getFeedback(grade) {
    if (grade === 'A') return 'Excellent';
    if (['A-', 'B+', 'B', 'B-'].includes(grade)) return 'Aim to A';
    if (['C+', 'C', 'C-'].includes(grade)) return 'Good effort';
    if (['D+', 'D', 'D-'].includes(grade)) return 'Below expectation';
    return 'You have to be serious';
}

function getPointsFromGrade(grade) {
    const gradeMap = {
        'A': 12, 'A-': 11, 'B+': 10, 'B': 9, 'B-': 8,
        'C+': 7, 'C': 6, 'C-': 5, 'D+': 4, 'D': 3, 'D-': 2, 'E': 1
    };
    return gradeMap[grade] || 1;
}

function getGradeFromPoints(points) {
    const grades = [
        { grade: 'E', points: 1 },
        { grade: 'D-', points: 2 },
        { grade: 'D', points: 3 },
        { grade: 'D+', points: 4 },
        { grade: 'C-', points: 5 },
        { grade: 'C', points: 6 },
        { grade: 'C+', points: 7 },
        { grade: 'B-', points: 8 },
        { grade: 'B', points: 9 },
        { grade: 'B+', points: 10 },
        { grade: 'A-', points: 11 },
        { grade: 'A', points: 12 }
    ];
    return grades.find(g => g.points === points) || { grade: 'E', points: 1 };
}

function addSubject() {
    const name = document.getElementById('subjectName').value;
    const category = document.getElementById('subjectCategory').value;
    const weight = parseInt(document.getElementById('subjectWeight').value);
    const score = parseFloat(document.getElementById('subjectScore').value);
    const remarks = document.getElementById('subjectRemarks').value;

    if (!name || isNaN(score) || score < 0 || score > 100 || isNaN(weight) || weight < 1 || weight > 5) {
        alert("Please enter valid subject details.");
        return;
    }

    const gradeData = getGrade(score);
    const feedback = getFeedback(gradeData.grade);
    const subjectObj = { name, category, weight, score, grade: gradeData.grade, points: gradeData.points, feedback, remarks, timestamp: new Date().toISOString() };
    subjects.push(subjectObj);
    
    updateTable();
    saveData();
    generateChart(); // Auto-generate chart when subject is added
    document.getElementById('subjectName').value = '';
    document.getElementById('subjectRemarks').value = '';
    
    // Notification for low grades
    if (gradeData.points <= 4) { // D+ or below
        showNotification(`Warning: ${name} has a low grade (${gradeData.grade}). Consider additional support.`);
    }
}

function showNotification(message) {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.style.display = 'block';
    setTimeout(() => {
        notification.style.display = 'none';
    }, 5000);
}

function updateTable() {
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    subjects.forEach((s, index) => {
        tbody.innerHTML += `
            <tr>
                <td>${s.name}</td>
                <td>${s.category}</td>
                <td>${s.weight}</td>
                <td>${s.score}</td>
                <td><strong>${s.grade}</strong></td>
                <td>${s.feedback}</td>
                <td>${s.remarks || '-'}</td>
                <td><button class="remove-btn" onclick="removeSubject(${index})">Remove</button></td>
            </tr>
        `;
    });
}

function removeSubject(index) {
    subjects.splice(index, 1);
    updateTable();
    saveData();
    if (subjects.length > 0) {
        generateChart();
    } else if (window.gradeChartInstance) {
        window.gradeChartInstance.destroy();
    }
}

function saveData() {
    const data = {
        studentInfo,
        subjects,
        isDarkMode
    };
    localStorage.setItem('graderData', JSON.stringify(data));
}

function loadData() {
    const data = JSON.parse(localStorage.getItem('graderData'));
    if (data) {
        studentInfo = data.studentInfo || { name: '', class: '', year: '' };
        subjects = data.subjects || [];
        isDarkMode = data.isDarkMode || false;
        
        document.getElementById('studentName').value = studentInfo.name;
        document.getElementById('studentClass').value = studentInfo.class;
        document.getElementById('academicYear').value = studentInfo.year;
        
        updateTable();
        if (subjects.length > 0) {
            generateChart();
        }
        if (isDarkMode) toggleDarkMode();
    }
}

function filterSubjects() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const tbody = document.getElementById('tableBody');
    tbody.innerHTML = '';
    
    subjects.forEach((s, index) => {
        if (s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query) || s.grade.toLowerCase().includes(query) || s.feedback.toLowerCase().includes(query)) {
            tbody.innerHTML += `
                <tr>
                    <td>${s.name}</td>
                    <td>${s.category}</td>
                    <td>${s.weight}</td>
                    <td>${s.score}</td>
                    <td><strong>${s.grade}</strong></td>
                    <td>${s.feedback}</td>
                    <td>${s.remarks || '-'}</td>
                    <td><button class="remove-btn" onclick="removeSubject(${index})">Remove</button></td>
                </tr>
            `;
        }
    });
}

function toggleDarkMode() {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode');
    saveData();
}

function exportToCSV() {
    let csv = 'Subject,Category,Weight,Score,Grade,Feedback,Remarks\n';
    subjects.forEach(s => {
        csv += `${s.name},${s.category},${s.weight},${s.score},${s.grade},"${s.feedback}","${s.remarks || ''}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grades.csv';
    a.click();
}

function exportToPDF() {
    // Simple PDF export using browser print
    window.print();
}

function importCSV() {
    const file = document.getElementById('csvFile').files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const csv = e.target.result;
        const lines = csv.split('\n');
        lines.shift(); // Remove header
        
        lines.forEach(line => {
            if (line.trim()) {
                const parts = line.split(',');
                const name = parts[0]?.trim();
                const category = parts[1]?.trim() || 'Core';
                const weight = parseInt(parts[2]) || 1;
                const score = parseFloat(parts[3]);
                const grade = parts[4]?.trim();
                const feedback = parts[5]?.replace(/"/g, '').trim() || '';
                const remarks = parts[6]?.replace(/"/g, '').trim() || '';
                
                if (name && score) {
                    const gradeData = grade ? { grade, points: getPointsFromGrade(grade) } : getGrade(score);
                    const subjectObj = { 
                        name, 
                        category, 
                        weight, 
                        score, 
                        grade: gradeData.grade, 
                        points: gradeData.points, 
                        feedback: feedback || getFeedback(gradeData.grade), 
                        remarks, 
                        timestamp: new Date().toISOString() 
                    };
                    subjects.push(subjectObj);
                }
            }
        });
        
        updateTable();
        saveData();
        document.getElementById('csvFile').value = '';
    };
    reader.readAsText(file);
}

function calculateStats() {
    if (subjects.length === 0) return;
    
    // Weighted mean
    const totalWeightedPoints = subjects.reduce((sum, s) => sum + (s.points * s.weight), 0);
    const totalWeights = subjects.reduce((sum, s) => sum + s.weight, 0);
    const weightedMeanPoints = Math.round(totalWeightedPoints / totalWeights);
    
    // Simple mean
    const totalPoints = subjects.reduce((sum, s) => sum + s.points, 0);
    const meanPoints = Math.round(totalPoints / subjects.length);
    
    // Median
    const sortedPoints = subjects.map(s => s.points).sort((a,b) => a-b);
    const medianPoints = sortedPoints.length % 2 === 0 
        ? (sortedPoints[sortedPoints.length/2 - 1] + sortedPoints[sortedPoints.length/2]) / 2
        : sortedPoints[Math.floor(sortedPoints.length/2)];
    const medianGrade = getGradeFromPoints(Math.round(medianPoints)).grade;
    
    // Grades lookup
    const grades = ['E','D-','D','D+','C-','C','C+','B-','B','B+','A-','A'];
    const weightedMeanGrade = grades[weightedMeanPoints - 1] || 'E';
    const meanGrade = grades[meanPoints - 1] || 'E';

    const studentName = document.getElementById('studentName').value || 'Student';
    const studentClass = document.getElementById('studentClass').value;
    const academicYear = document.getElementById('academicYear').value;
    
    let studentHeader = `<h3 style="color: #2c3e50; margin-bottom: 15px;">Student: ${studentName}`;
    if (studentClass) studentHeader += ` | Class: ${studentClass}`;
    if (academicYear) studentHeader += ` | Year: ${academicYear}`;
    studentHeader += `</h3>`;
    
    document.getElementById('statsDisplay').innerHTML = studentHeader + `
        <p>Simple Mean: <strong>${meanGrade}</strong></p>
        <p>Weighted Mean: <strong>${weightedMeanGrade}</strong></p>
        <p>Median Grade: <strong>${medianGrade}</strong></p>
        <p>Total Subjects: <strong>${subjects.length}</strong></p>
    `;
    
    document.getElementById('finalResult').innerHTML = 
        `Overall Grade: <span style="color: #27ae60;">${weightedMeanGrade}</span> - ${getFeedback(weightedMeanGrade)}`;
    
    // Generate chart
    generateChart();
}

function generateChart() {
    if (subjects.length === 0) return;
    
    // Destroy existing chart if it exists
    if (window.gradeChartInstance) {
        window.gradeChartInstance.destroy();
    }
    
    const ctx = document.getElementById('gradeChart').getContext('2d');
    
    // Prepare data: Subject names with categories and their scores
    const subjectLabels = subjects.map(s => `${s.name}\n(${s.category})`);
    const scores = subjects.map(s => s.score);
    const grades = subjects.map(s => s.grade);
    
    // Color code based on grades
    const getGradeColor = (grade) => {
        const colorMap = {
            'A': 'rgba(46, 204, 113, 0.7)',     // Green - Excellent
            'A-': 'rgba(52, 211, 153, 0.7)',
            'B+': 'rgba(58, 218, 193, 0.7)',
            'B': 'rgba(41, 128, 185, 0.7)',     // Blue - Aim to A
            'B-': 'rgba(52, 152, 219, 0.7)',
            'C+': 'rgba(155, 89, 182, 0.7)',    // Purple - Good effort
            'C': 'rgba(142, 68, 173, 0.7)',
            'C-': 'rgba(108, 52, 131, 0.7)',
            'D+': 'rgba(230, 126, 34, 0.7)',    // Orange - Below expectation
            'D': 'rgba(241, 196, 15, 0.7)',
            'D-': 'rgba(243, 156, 18, 0.7)',
            'E': 'rgba(231, 76, 60, 0.7)'       // Red - Serious
        };
        return colorMap[grade] || 'rgba(149, 165, 166, 0.7)';
    };
    
    const backgroundColor = grades.map(g => getGradeColor(g));
    
    window.gradeChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: subjectLabels,
            datasets: [{
                label: 'Subject Scores',
                data: scores,
                backgroundColor: backgroundColor,
                borderColor: backgroundColor.map(c => c.replace('0.7', '1')),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                tooltip: {
                    callbacks: {
                        afterLabel: function(context) {
                            const idx = context.dataIndex;
                            return `Grade: ${grades[idx]}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    title: {
                        display: true,
                        text: 'Score'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Subjects (Category)'
                    }
                }
            }
        }
    });
}

// Load data on page load
window.onload = loadData;

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.ctrlKey) {
        // Enter to add subject if focus is on input
        const activeElement = document.activeElement;
        if (activeElement.id === 'subjectName' || activeElement.id === 'subjectScore' || activeElement.id === 'subjectRemarks') {
            addSubject();
        }
    } else if (e.ctrlKey && e.key === 'Enter') {
        // Ctrl+Enter to calculate stats
        calculateStats();
    }
});