// 数据存储对象
class DataStorage {
    static getExpenses() {
        return JSON.parse(localStorage.getItem('expenses')) || [];
    }

    static saveExpenses(expenses) {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    }

    static getIncomes() {
        return JSON.parse(localStorage.getItem('incomes')) || [];
    }

    static saveIncomes(incomes) {
        localStorage.setItem('incomes', JSON.stringify(incomes));
    }

    static getExpenseCategories() {
        return JSON.parse(localStorage.getItem('expenseCategories')) || ['餐饮', '交通', '购物', '娱乐', '房租', '水电费', '目标储蓄'];
    }

    static saveExpenseCategories(categories) {
        localStorage.setItem('expenseCategories', JSON.stringify(categories));
    }

    static getIncomeCategories() {
        return JSON.parse(localStorage.getItem('incomeCategories')) || ['工资', '奖金', '投资', '兼职', '其他'];
    }

    static saveIncomeCategories(categories) {
        localStorage.setItem('incomeCategories', JSON.stringify(categories));
    }

    static getAccounts() {
        return JSON.parse(localStorage.getItem('accounts')) || ['现金', '微信', '支付宝', '银行卡'];
    }

    static saveAccounts(accounts) {
        localStorage.setItem('accounts', JSON.stringify(accounts));
    }

    static getGoals() {
        return JSON.parse(localStorage.getItem('goals')) || [];
    }

    static saveGoals(goals) {
        localStorage.setItem('goals', JSON.stringify(goals));
    }
}

// 记账应用类
class BudgetApp {
    constructor() {
        this.expenses = [];
        this.incomes = [];
        this.expenseCategories = [];
        this.incomeCategories = [];
        this.accounts = [];
        this.goals = [];
        this.currentPeriod = 'day';
        this.init();
    }

    init() {
        // 加载数据
        this.loadData();
        // 初始化页面
        this.initPage();
        // 绑定事件
        this.bindEvents();
        // 渲染初始数据
        this.renderExpenseList();
        this.renderIncomeList();
        this.renderGoals();
        this.updateStatistics();
    }

    loadData() {
        this.expenses = DataStorage.getExpenses();
        this.incomes = DataStorage.getIncomes();
        this.expenseCategories = DataStorage.getExpenseCategories();
        this.incomeCategories = DataStorage.getIncomeCategories();
        this.accounts = DataStorage.getAccounts();
        this.goals = DataStorage.getGoals();
    }

    saveData() {
        DataStorage.saveExpenses(this.expenses);
        DataStorage.saveIncomes(this.incomes);
        DataStorage.saveExpenseCategories(this.expenseCategories);
        DataStorage.saveIncomeCategories(this.incomeCategories);
        DataStorage.saveAccounts(this.accounts);
        DataStorage.saveGoals(this.goals);
    }

    initPage() {
        // 设置当前时间
        const now = new Date();
        const dateString = now.toISOString().slice(0, 16);
        document.getElementById('expense-date').value = dateString;
        document.getElementById('income-date').value = dateString;
        
        // 初始化下拉菜单
        this.initSelects();
    }

    initSelects() {
        // 支出类别
        const expenseCategorySelect = document.getElementById('expense-category');
        expenseCategorySelect.innerHTML = '<option value="">请选择类别</option>';
        this.expenseCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            expenseCategorySelect.appendChild(option);
        });

        // 收入类别
        const incomeCategorySelect = document.getElementById('income-category');
        incomeCategorySelect.innerHTML = '<option value="">请选择类别</option>';
        this.incomeCategories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            incomeCategorySelect.appendChild(option);
        });

        // 账户
        const expenseAccountSelect = document.getElementById('expense-account');
        const incomeAccountSelect = document.getElementById('income-account');
        [expenseAccountSelect, incomeAccountSelect].forEach(select => {
            select.innerHTML = '<option value="">请选择账户</option>';
            this.accounts.forEach(account => {
                const option = document.createElement('option');
                option.value = account;
                option.textContent = account;
                select.appendChild(option);
            });
        });
    }

    bindEvents() {
        // 导航按钮
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchSection(e.target.dataset.section);
            });
        });

        // 支出表单
        document.getElementById('expense-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addExpense();
        });

        // 收入表单
        document.getElementById('income-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addIncome();
        });

        // 添加支出类别
        document.getElementById('add-category').addEventListener('click', () => {
            this.addCategory('expense');
        });

        // 添加收入类别
        document.getElementById('add-income-category').addEventListener('click', () => {
            this.addCategory('income');
        });

        // 添加账户
        document.getElementById('add-account').addEventListener('click', () => {
            this.addAccount();
        });

        // 统计标签
        document.querySelectorAll('.stat-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchPeriod(e.target.dataset.period);
            });
        });

        // 目标表单
        document.getElementById('goal-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addGoal();
        });

        // 修改模态框
        const editModal = document.getElementById('edit-modal');
        const closeModal = document.querySelector('.close');
        
        closeModal.addEventListener('click', () => {
            editModal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === editModal) {
                editModal.style.display = 'none';
            }
        });

        // 编辑表单提交
        document.getElementById('edit-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEdit();
        });
    }

    switchSection(sectionId) {
        // 移除所有active类
        document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
        
        // 添加active类到当前选择
        document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');
        document.getElementById(sectionId).classList.add('active');
        
        // 更新统计数据
        if (sectionId === 'statistics') {
            this.updateStatistics();
        }
    }

    addExpense() {
        const amount = parseFloat(document.getElementById('expense-amount').value);
        const date = document.getElementById('expense-date').value;
        const category = document.getElementById('expense-category').value;
        const account = document.getElementById('expense-account').value;
        const note = document.getElementById('expense-note').value;

        const expense = {
            id: Date.now() + Math.random(),
            amount,
            date,
            category,
            account,
            note,
            type: 'expense'
        };

        this.expenses.push(expense);
        this.saveData();
        this.renderExpenseList();
        this.updateStatistics();
        this.updateGoalsProgress();
        
        // 清空表单
        document.getElementById('expense-form').reset();
        document.getElementById('expense-date').value = new Date().toISOString().slice(0, 16);
    }

    addIncome() {
        const amount = parseFloat(document.getElementById('income-amount').value);
        const date = document.getElementById('income-date').value;
        const category = document.getElementById('income-category').value;
        const account = document.getElementById('income-account').value;
        const note = document.getElementById('income-note').value;

        const income = {
            id: Date.now() + Math.random(),
            amount,
            date,
            category,
            account,
            note,
            type: 'income'
        };

        this.incomes.push(income);
        this.saveData();
        this.renderIncomeList();
        this.updateStatistics();
        
        // 清空表单
        document.getElementById('income-form').reset();
        document.getElementById('income-date').value = new Date().toISOString().slice(0, 16);
    }

    addCategory(type) {
        const inputId = type === 'expense' ? 'new-category' : 'new-income-category';
        const input = document.getElementById(inputId);
        const category = input.value.trim();

        if (category && category.length > 0) {
            if (type === 'expense') {
                if (!this.expenseCategories.includes(category)) {
                    this.expenseCategories.push(category);
                    this.saveData();
                    this.initSelects();
                }
            } else {
                if (!this.incomeCategories.includes(category)) {
                    this.incomeCategories.push(category);
                    this.saveData();
                    this.initSelects();
                }
            }
            input.value = '';
        }
    }

    addAccount() {
        const input = document.getElementById('new-account');
        const account = input.value.trim();

        if (account && account.length > 0 && !this.accounts.includes(account)) {
            this.accounts.push(account);
            this.saveData();
            this.initSelects();
            input.value = '';
        }
    }

    renderExpenseList() {
        const listContainer = document.getElementById('expense-list');
        listContainer.innerHTML = '';

        this.expenses.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(expense => {
            const item = this.createRecordItem(expense);
            listContainer.appendChild(item);
        });
    }

    renderIncomeList() {
        const listContainer = document.getElementById('income-list');
        listContainer.innerHTML = '';

        this.incomes.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(income => {
            const item = this.createRecordItem(income);
            listContainer.appendChild(item);
        });
    }

    createRecordItem(record) {
        const item = document.createElement('div');
        item.className = 'record-item';
        item.innerHTML = `
            <div class="record-info">
                <div class="record-amount ${record.type === 'expense' ? 'expense-amount' : 'income-amount'}">
                    ${record.type === 'expense' ? '-' : '+'}${record.amount.toFixed(2)} 元
                </div>
                <div class="record-details">
                    <div class="record-category">${record.category}</div>
                    <div class="record-date">${new Date(record.date).toLocaleString()}</div>
                    <div class="record-account">账户：${record.account}</div>
                    ${record.note ? `<div class="record-note">备注：${record.note}</div>` : ''}
                </div>
            </div>
            <button class="edit-btn" data-id="${record.id}" data-type="${record.type}">修改</button>
        `;

        // 绑定修改按钮事件
        item.querySelector('.edit-btn').addEventListener('click', (e) => {
            this.openEditModal(record);
        });

        return item;
    }

    openEditModal(record) {
        const modal = document.getElementById('edit-modal');
        document.getElementById('edit-id').value = record.id;
        document.getElementById('edit-type').value = record.type;
        document.getElementById('edit-amount').value = record.amount;
        document.getElementById('edit-date').value = record.date;
        document.getElementById('edit-note').value = record.note;

        // 填充类别和账户下拉菜单
        const categorySelect = document.getElementById('edit-category');
        const accountSelect = document.getElementById('edit-account');
        
        // 清空现有选项
        categorySelect.innerHTML = '';
        accountSelect.innerHTML = '';

        // 添加类别选项
        const categories = record.type === 'expense' ? this.expenseCategories : this.incomeCategories;
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            if (category === record.category) option.selected = true;
            categorySelect.appendChild(option);
        });

        // 添加账户选项
        this.accounts.forEach(account => {
            const option = document.createElement('option');
            option.value = account;
            option.textContent = account;
            if (account === record.account) option.selected = true;
            accountSelect.appendChild(option);
        });

        modal.style.display = 'block';
    }

    saveEdit() {
        const id = parseFloat(document.getElementById('edit-id').value);
        const type = document.getElementById('edit-type').value;
        const amount = parseFloat(document.getElementById('edit-amount').value);
        const date = document.getElementById('edit-date').value;
        const category = document.getElementById('edit-category').value;
        const account = document.getElementById('edit-account').value;
        const note = document.getElementById('edit-note').value;

        const records = type === 'expense' ? this.expenses : this.incomes;
        const index = records.findIndex(item => item.id === id);

        if (index !== -1) {
            records[index] = {
                ...records[index],
                amount,
                date,
                category,
                account,
                note
            };

            this.saveData();
            
            if (type === 'expense') {
                this.renderExpenseList();
            } else {
                this.renderIncomeList();
            }
            
            this.updateStatistics();
            this.updateGoalsProgress();
        }

        document.getElementById('edit-modal').style.display = 'none';
    }

    switchPeriod(period) {
        this.currentPeriod = period;
        document.querySelectorAll('.stat-tab').forEach(tab => tab.classList.remove('active'));
        document.querySelector(`[data-period="${period}"]`).classList.add('active');
        this.updateStatistics();
    }

    updateStatistics() {
        const period = this.currentPeriod;
        const now = new Date();
        let startDate;

        // 计算时间范围
        switch(period) {
            case 'day':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
        }

        // 过滤数据
        const filteredExpenses = this.expenses.filter(expense => new Date(expense.date) >= startDate);
        const filteredIncomes = this.incomes.filter(income => new Date(income.date) >= startDate);

        // 计算总金额
        const totalExpense = filteredExpenses.reduce((sum, expense) => sum + expense.amount, 0);
        const totalIncome = filteredIncomes.reduce((sum, income) => sum + income.amount, 0);

        document.getElementById('total-expense').textContent = totalExpense.toFixed(2);
        document.getElementById('total-income').textContent = totalIncome.toFixed(2);

        // 渲染支出图表
        this.renderChart('expense-chart', filteredExpenses, totalExpense);
        // 渲染收入图表
        this.renderChart('income-chart', filteredIncomes, totalIncome);
    }

    renderChart(containerId, records, total) {
        const container = document.getElementById(containerId);
        
        if (records.length === 0) {
            container.innerHTML = '<div class="no-data">暂无数据</div>';
            return;
        }

        // 按类别分组
        const categoryMap = new Map();
        records.forEach(record => {
            const category = record.category;
            categoryMap.set(category, (categoryMap.get(category) || 0) + record.amount);
        });

        // 生成图表
        let chartHTML = '<div class="chart">';
        categoryMap.forEach((amount, category) => {
            const percentage = total > 0 ? (amount / total * 100).toFixed(1) : 0;
            chartHTML += `
                <div class="chart-item">
                    <div class="chart-label">${category}</div>
                    <div class="chart-bar-container">
                        <div class="chart-bar" style="width: ${percentage}%;"></div>
                        <div class="chart-percentage">${percentage}%</div>
                    </div>
                    <div class="chart-amount">${amount.toFixed(2)} 元</div>
                </div>
            `;
        });
        chartHTML += '</div>';

        container.innerHTML = chartHTML;
    }

    addGoal() {
        const name = document.getElementById('goal-name').value;
        const targetAmount = parseFloat(document.getElementById('goal-amount').value);

        const goal = {
            id: Date.now(),
            name,
            targetAmount,
            savedAmount: 0
        };

        this.goals.push(goal);
        this.saveData();
        this.renderGoals();
        
        // 清空表单
        document.getElementById('goal-form').reset();
    }

    renderGoals() {
        const container = document.getElementById('goals-list');
        container.innerHTML = '';

        this.goals.forEach(goal => {
            const progress = goal.targetAmount > 0 ? (goal.savedAmount / goal.targetAmount * 100).toFixed(1) : 0;
            const goalItem = document.createElement('div');
            goalItem.className = 'goal-item';
            goalItem.innerHTML = `
                <h3>${goal.name}</h3>
                <div class="goal-amounts">
                    <div>已存：${goal.savedAmount.toFixed(2)} 元</div>
                    <div>目标：${goal.targetAmount.toFixed(2)} 元</div>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar" style="width: ${progress}%;"></div>
                    <div class="progress-text">${progress}%</div>
                </div>
            `;
            container.appendChild(goalItem);
        });
    }

    updateGoalsProgress() {
        // 计算目标储蓄总额
        const savedAmount = this.expenses
            .filter(expense => expense.category === '目标储蓄')
            .reduce((sum, expense) => sum + expense.amount, 0);

        // 更新所有目标的已存金额
        this.goals.forEach(goal => {
            goal.savedAmount = savedAmount;
        });

        this.saveData();
        this.renderGoals();
    }
}

// 初始化应用
window.addEventListener('DOMContentLoaded', () => {
    new BudgetApp();
});