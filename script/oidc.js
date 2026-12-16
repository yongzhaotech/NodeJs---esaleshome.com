const noAccount = "I don't have an account";
const hasAccount = 'I already have an account';
const register = document.getElementById('info-display');
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitButton = document.getElementById('submit-button');
const forgotPasswordButton = document.getElementById('forgot-password');

const createParagraph = () => document.createElement('p');
const createLabel = (text) => {
	const label = document.createElement('label');
	label.textContent = text;
	label.appendChild(document.createElement('br'));
	return label;
};
const createLink = (text) => {
	const link = document.createElement('div');
	link.textContent = text;
	link.classList.add('clickable');
	return link;
};
const createMessage = () => {
	const message = document.createElement('ul');
	return message;
};

const addMessage = (messageContainer, message, type = 'error') => {
	const li = document.createElement('li');
	li.classList.add(type);
	li.textContent = message;
	messageContainer.appendChild(li);
};

const validEmail = (eml) => eml.match(/^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/);

const validPassword = (pwd) => pwd.match(/[a-z]+/i) && pwd.match(/\d+/) && pwd.length >= 10 && !pwd.match(/\s/);

const validName = (name) => name.match(/^[a-z]+$/i);

const getError = (firstName, lastName, email, password, confirmPassword) => {
	const errors = [];
	if (!validEmail(email.value)) {
		email.classList.add('error');
		errors.push([email, 'Invalid email']);
	} else {
		email.classList.remove('error');
	}
	if (!validPassword(password.value)) {
		password.classList.add('error');
		errors.push([password, 'password: minimum 10 characters, at least one English letter and one digit, no space']);
	} else {
		password.classList.remove('error');
	}
	if (password.value !== confirmPassword.value) {
		confirmPassword.classList.add('error');
		errors.push([confirmPassword, 'Passwords do not match']);
	} else {
		confirmPassword.classList.remove('error');
	}
	if (!validName(firstName.value)) {
		firstName.classList.add('error');
		errors.push([firstName, 'Invalid first name']);
	} else {
		firstName.classList.remove('error');
	}
	if (!validName(lastName.value)) {
		lastName.classList.add('error');
		errors.push([lastName, 'Invalid last name']);
	} else {
		lastName.classList.remove('error');
	}
	if (errors.length) {
		errors[0][0].focus();
		return errors;
	}
	return null;
};

const getEmailError = (email) => {
	if (!validEmail(email.value)) {
		email.classList.add('error');
		email.focus();
		return 'Invalid email';
	}
	email.classList.remove('error');
	return null;
};

const hit = async (uri) => {
	await fetch('/request', {
		method: 'POST',
		body: new URLSearchParams({
			action: 'hits',
			uri: uri ?? decodeURIComponent(window.location.href).substring(0, 100),
		}),
	});
};

const init = () => {
	const message = createMessage();

	const registerLink = createLink(noAccount);
	loginForm.after(registerLink);
	registerLink.after(message);

	const loginLink = createLink(hasAccount);
	loginLink.addEventListener('click', () => {
		window.location.reload();
	});

	registerLink.addEventListener('click', () => {
		hit('register account');
		loginForm.removeChild(submitButton);
		loginForm.removeChild(forgotPasswordButton);
		registerLink.replaceWith(loginLink);
		let paragraph = createParagraph();
		let label = createLabel('Confirm Password');
		const confirmPassword = document.createElement('input');
		confirmPassword.type = 'password';
		confirmPassword.name = 'confirm-password';
		confirmPassword.required = true;
		confirmPassword.placeholder = 'Confirm Password';
		label.appendChild(confirmPassword);
		paragraph.appendChild(label);
		loginForm.appendChild(paragraph);

		paragraph = createParagraph();
		label = createLabel('First Name');
		const firstName = document.createElement('input');
		firstName.type = 'text';
		firstName.name = 'first_name';
		firstName.required = true;
		firstName.placeholder = 'First Name';
		label.appendChild(firstName);
		paragraph.appendChild(label);
		loginForm.appendChild(paragraph);

		paragraph = createParagraph();
		label = createLabel('Last Name');
		const lastName = document.createElement('input');
		lastName.type = 'text';
		lastName.name = 'last_name';
		lastName.required = true;
		lastName.placeholder = 'Last Name';
		label.appendChild(lastName);
		paragraph.appendChild(label);
		loginForm.appendChild(paragraph);

		const registerButton = document.createElement('button');
		registerButton.type = 'button';
		registerButton.textContent = 'Register and authorize';
		loginForm.appendChild(registerButton);

		registerButton.addEventListener('click', async () => {
			hit('register button clicked');
			message.replaceChildren();
			const errors = getError(firstName, lastName, emailInput, passwordInput, confirmPassword);
			if (errors) {
				errors.forEach(([, error]) => addMessage(message, error));
				return;
			}
			registerButton.disabled = true;
			const response = await fetch('/register', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					firstName: firstName.value,
					lastName: lastName.value,
					email: emailInput.value,
					password: passwordInput.value,
				}),
			});
			if (response.ok) {
				const data = await response.json();
				if (!data.error) {
					hit(`register success ${emailInput.value}`);
					loginForm.submit();
				} else {
					hit(`register failed ${data.error}: ${emailInput.value}`);
					addMessage(message, data.error);
				}
			} else {
				addMessage(message, 'Registration failed');
			}
			registerButton.disabled = false;
		});
	});

	forgotPasswordButton.addEventListener('click', async () => {
		hit('forgot password');
		message.replaceChildren();
		const error = getEmailError(emailInput);
		if (error) {
			addMessage(message, error);
			return;
		}
		forgotPasswordButton.disabled = true;
		const response = await fetch('/forget-password', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email: emailInput.value,
			}),
		});
		if (response.ok) {
			const data = await response.json();
			if (!data.error) {
				hit('forgot password success');
				const successMessages = ['please check your inbox and follow the link to reset your password'];
				if (data.message) {
					successMessages.unshift(data.message);
				}
				successMessages.forEach((msg) => addMessage(message, msg, 'success'));
				emailInput.value = '';
			} else {
				hit(`forgot password failed ${data.error}: ${emailInput.value}`);
				addMessage(message, data.error);
			}
		} else {
			addMessage(message, 'Forgot password request failed');
		}
		forgotPasswordButton.disabled = false;
	});

	hit();
};

init();
