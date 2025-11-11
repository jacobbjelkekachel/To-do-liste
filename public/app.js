const API_BASE = '/api/tasks';

const elements = {
	form: document.getElementById('new-task-form'),
	input: document.getElementById('new-task-input'),
	list: document.getElementById('task-list'),
	clearCompleted: document.getElementById('clear-completed-btn')
};

async function api(method, path = '', body) {
	const res = await fetch(`${API_BASE}${path}`, {
		method,
		headers: { 'Content-Type': 'application/json' },
		body: body ? JSON.stringify(body) : undefined
	});
	if (!res.ok) {
		let msg = `Feil: ${res.status}`;
		try { const data = await res.json(); if (data?.error) msg = data.error; } catch {}
		throw new Error(msg);
	}
	return res.status === 204 ? null : res.json();
}

function createTaskElement(task) {
	const li = document.createElement('li');
	li.className = 'task';
	li.dataset.id = task.id;

	const checkbox = document.createElement('input');
	checkbox.type = 'checkbox';
	checkbox.checked = !!task.completed;
	checkbox.ariaLabel = 'Merk som ferdig';

	const text = document.createElement('input');
	text.type = 'text';
	text.value = task.text;
	text.className = 'text' + (task.completed ? ' completed' : '');
	text.readOnly = true;
	text.spellcheck = false;

	const editBtn = document.createElement('button');
	editBtn.className = 'btn';
	editBtn.textContent = 'Rediger';

	const saveBtn = document.createElement('button');
	saveBtn.className = 'btn';
	saveBtn.textContent = 'Lagre';
	saveBtn.style.display = 'none';

	const delBtn = document.createElement('button');
	delBtn.className = 'btn btn-danger';
	delBtn.textContent = 'Slett';

	li.append(checkbox, text, editBtn, saveBtn, delBtn);

	checkbox.addEventListener('change', async () => {
		try {
			await api('PUT', `/${task.id}`, { completed: checkbox.checked });
			text.classList.toggle('completed', checkbox.checked);
		} catch (e) {
			checkbox.checked = !checkbox.checked;
			alert(e.message);
		}
	});

	editBtn.addEventListener('click', () => {
		text.readOnly = false;
		text.focus();
		text.setSelectionRange(text.value.length, text.value.length);
		editBtn.style.display = 'none';
		saveBtn.style.display = 'inline-block';
	});

	async function saveEdit() {
		const newText = text.value.trim();
		if (!newText) {
			text.value = task.text;
		} else if (newText !== task.text) {
			try {
				const updated = await api('PUT', `/${task.id}`, { text: newText });
				task.text = updated.text;
			} catch (e) {
				alert(e.message);
				text.value = task.text;
			}
		}
		text.readOnly = true;
		editBtn.style.display = 'inline-block';
		saveBtn.style.display = 'none';
	}

	saveBtn.addEventListener('click', saveEdit);
	text.addEventListener('keydown', (ev) => {
		if (ev.key === 'Enter') {
			ev.preventDefault();
			saveEdit();
		} else if (ev.key === 'Escape') {
			text.value = task.text;
			text.readOnly = true;
			editBtn.style.display = 'inline-block';
			saveBtn.style.display = 'none';
		}
	});

	delBtn.addEventListener('click', async () => {
		if (!confirm('Slette oppgaven?')) return;
		try {
			await api('DELETE', `/${task.id}`);
			li.remove();
		} catch (e) {
			alert(e.message);
		}
	});

	return li;
}

function renderTasks(tasks) {
	elements.list.innerHTML = '';
	for (const task of tasks) {
		elements.list.appendChild(createTaskElement(task));
	}
}

async function loadTasks() {
	const tasks = await api('GET', '');
	renderTasks(tasks);
}

elements.form.addEventListener('submit', async (e) => {
	e.preventDefault();
	const text = elements.input.value.trim();
	if (!text) return;
	try {
		const task = await api('POST', '', { text });
		elements.list.prepend(createTaskElement(task));
		elements.input.value = '';
		elements.input.focus();
	} catch (err) {
		alert(err.message);
	}
});

elements.clearCompleted.addEventListener('click', async () => {
	try {
		const res = await api('DELETE', '?completed=true');
		if (res?.removed >= 0) {
			[...elements.list.children].forEach(li => {
				const cb = li.querySelector('input[type="checkbox"]');
				if (cb && cb.checked) li.remove();
			});
		}
	} catch (e) {
		alert(e.message);
	}
});

// Initial load on startup/restart
loadTasks().catch(err => alert(err.message));


