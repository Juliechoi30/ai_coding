// 투두리스트 애플리케이션
class TodoApp {
    constructor() {
        this.todos = [];
        this.currentDate = new Date();
        this.currentView = 'list';
        
        this.init();
    }

    init() {
        this.loadTodos();
        this.bindEvents();
        this.render();
        this.setDefaultDate();
    }

    bindEvents() {
        // 할일 추가
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 뷰 토글
        document.getElementById('listViewBtn').addEventListener('click', () => this.switchView('list'));
        document.getElementById('calendarViewBtn').addEventListener('click', () => this.switchView('calendar'));

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));
    }

    setDefaultDate() {
        // 한국 시간대 기준으로 현재 날짜 가져오기
        const now = new Date();
        const koreaTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Seoul"}));
        const year = koreaTime.getFullYear();
        const month = String(koreaTime.getMonth() + 1).padStart(2, '0');
        const day = String(koreaTime.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;
        document.getElementById('todoDate').value = dateString;
        
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        const text = input.value.trim();
        const date = dateInput.value;

        if (!text) {
            alert('할일을 입력해주세요!');
            return;
        }

        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }


        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.render();

        // 입력 필드 초기화
        input.value = '';
        input.focus();
    }

    deleteTodo(id) {
        if (confirm('정말 삭제하시겠습니까?')) {
            this.todos = this.todos.filter(todo => todo.id !== id);
            this.saveTodos();
            this.render();
        }
    }

    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) return;

        const newText = prompt('할일을 수정하세요:', todo.text);
        if (newText && newText.trim() !== todo.text) {
            todo.text = newText.trim();
            this.saveTodos();
            this.render();
        }
    }

    switchView(view) {
        this.currentView = view;
        
        // 버튼 상태 업데이트
        document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`${view}ViewBtn`).classList.add('active');

        // 뷰 섹션 토글
        document.getElementById('listView').classList.toggle('hidden', view !== 'list');
        document.getElementById('calendarView').classList.toggle('hidden', view !== 'calendar');

        if (view === 'calendar') {
            this.renderCalendar();
        }
    }

    changeMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.renderCalendar();
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // 달력 헤더 업데이트
        document.getElementById('currentMonth').textContent = 
            `${year}년 ${month + 1}월`;

        // 달력 그리드 생성
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        const calendarDays = document.getElementById('calendarDays');
        calendarDays.innerHTML = '';

        // 한국 시간대 기준으로 현재 날짜 가져오기
        const now = new Date();
        const koreaTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Seoul"}));
        const today = new Date(koreaTime.getFullYear(), koreaTime.getMonth(), koreaTime.getDate());

        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);

            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            if (currentDate.getMonth() !== month) {
                dayElement.classList.add('other-month');
            }

            if (currentDate.getTime() === today.getTime()) {
                dayElement.classList.add('today');
            }

            // 날짜 표시
            const dayNumber = document.createElement('div');
            dayNumber.className = 'day-number';
            dayNumber.textContent = currentDate.getDate();
            dayElement.appendChild(dayNumber);

            // 해당 날짜의 할일들 표시 (로컬 날짜 형식으로 변환)
            const currentYear = currentDate.getFullYear();
            const currentMonth = String(currentDate.getMonth() + 1).padStart(2, '0');
            const currentDay = String(currentDate.getDate()).padStart(2, '0');
            const dateString = `${currentYear}-${currentMonth}-${currentDay}`;
            const dayTodos = this.todos.filter(todo => todo.date === dateString);
            
            if (dayTodos.length > 0) {
                const todosContainer = document.createElement('div');
                todosContainer.className = 'day-todos';
                
                dayTodos.slice(0, 3).forEach(todo => {
                    const todoPreview = document.createElement('div');
                    todoPreview.className = 'todo-preview';
                    todoPreview.textContent = todo.text;
                    if (todo.completed) {
                        todoPreview.style.textDecoration = 'line-through';
                        todoPreview.style.opacity = '0.6';
                    }
                    todosContainer.appendChild(todoPreview);
                });

                if (dayTodos.length > 3) {
                    const moreText = document.createElement('div');
                    moreText.className = 'todo-preview';
                    moreText.textContent = `+${dayTodos.length - 3}개 더`;
                    moreText.style.fontStyle = 'italic';
                    moreText.style.color = '#999';
                    todosContainer.appendChild(moreText);
                }

                dayElement.appendChild(todosContainer);
            }

            // 클릭 이벤트 - 해당 날짜로 날짜 입력 필드 설정
            dayElement.addEventListener('click', () => {
                document.getElementById('todoDate').value = dateString;
                this.switchView('list');
            });

            calendarDays.appendChild(dayElement);
        }
    }

    render() {
        this.renderTodoList();
        if (this.currentView === 'calendar') {
            this.renderCalendar();
        }
    }

    renderTodoList() {
        const todoList = document.getElementById('todoList');
        todoList.innerHTML = '';

        if (this.todos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.innerHTML = `
                <div style="text-align: center; padding: 40px; color: #999;">
                    <div style="font-size: 3rem; margin-bottom: 20px;">📝</div>
                    <div>아직 할일이 없습니다.<br>새로운 할일을 추가해보세요!</div>
                </div>
            `;
            todoList.appendChild(emptyMessage);
            return;
        }

        // 날짜별로 그룹화
        const groupedTodos = this.groupTodosByDate();
        
        Object.keys(groupedTodos).sort().forEach(date => {
            const dateGroup = document.createElement('li');
            dateGroup.innerHTML = `
                <div style="font-weight: 600; color: #6b73ff; margin: 20px 0 10px 0; padding: 10px; background: rgba(107, 115, 255, 0.1); border-radius: 8px;">
                    📅 ${this.formatDate(date)}
                </div>
            `;
            todoList.appendChild(dateGroup);

            groupedTodos[date].forEach(todo => {
                const todoItem = this.createTodoElement(todo);
                todoList.appendChild(todoItem);
            });
        });
    }

    groupTodosByDate() {
        return this.todos.reduce((groups, todo) => {
            const date = todo.date;
            if (!groups[date]) {
                groups[date] = [];
            }
            groups[date].push(todo);
            return groups;
        }, {});
    }

    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.innerHTML = `
            <div class="todo-content">
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                     onclick="app.toggleTodo(${todo.id})"></div>
                <div class="todo-text ${todo.completed ? 'completed' : ''}">${this.escapeHtml(todo.text)}</div>
            </div>
            <div class="todo-actions">
                <button class="edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                <button class="delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>
            </div>
        `;
        return li;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        // 한국 시간대 기준으로 현재 날짜 가져오기
        const now = new Date();
        const koreaTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Seoul"}));
        const today = new Date(koreaTime.getFullYear(), koreaTime.getMonth(), koreaTime.getDate());
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        if (targetDate.getTime() === today.getTime()) {
            return '오늘';
        } else if (targetDate.getTime() === yesterday.getTime()) {
            return '어제';
        } else if (targetDate.getTime() === tomorrow.getTime()) {
            return '내일';
        } else {
            return date.toLocaleDateString('ko-KR', {
                month: 'long',
                day: 'numeric',
                weekday: 'short'
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    loadTodos() {
        const saved = localStorage.getItem('todos');
        if (saved) {
            this.todos = JSON.parse(saved);
        }
    }
}

// 애플리케이션 초기화
const app = new TodoApp();
