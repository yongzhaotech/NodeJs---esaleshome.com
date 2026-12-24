const noAccount = "I don't have an account";
const hasAccount = 'I already have an account';
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitButton = document.getElementById('submit-button');
const forgotPasswordButton = document.getElementById('forgot-password');
const errorMessage = document.getElementById('error-message');
const confirmPassword = document.createElement('input');
const firstName = document.createElement('input');
const lastName = document.createElement('input');
const ssoDialog = document.getElementById('sso-dialog');
let message = null;

const createParagraph = () => document.createElement('p');
const createLabel = (text) => {
	const label = document.createElement('label');
	label.textContent = text;
	label.appendChild(document.createElement('br'));
	return label;
};
const createToggleButton = (text) => {
	const button = document.createElement('button');
	button.type = 'button';
	button.textContent = text;
	button.classList.add('clickable');
	return button;
};
const createMessage = () => {
	const message = document.createElement('ul');
	message.setAttribute('aria-live', 'polite');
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

const validName = (name) => {
	const trimmedName = name.trim();
	return trimmedName.length > 0 && Array.from(trimmedName).length <= 30;
};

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

const clearMessages = () => {
	if (errorMessage) {
		errorMessage.replaceChildren();
	}
	if (message) {
		message.replaceChildren();
	}
};

const clearRegistrationFields = () => {
	[emailInput, passwordInput, confirmPassword, firstName, lastName].forEach((field) =>
		field.classList.remove('error')
	);
	[confirmPassword, firstName, lastName].forEach((field) => {
		field.value = '';
	});
};

const hit = async (uri) => {
	try {
		await fetch('/request', {
			method: 'POST',
			body: new URLSearchParams({
				action: 'hits',
				uri: uri ?? decodeURIComponent(document.location.href).substring(0, 120),
			}),
		});
	} catch {
		// Tracking should never interrupt sign-in or registration.
	}
};

const init = () => {
	ssoDialog.showModal();
	message = createMessage();

	const extraFields = document.createDocumentFragment();
	let paragraph = createParagraph();
	let label = createLabel('Confirm Password');

	confirmPassword.type = 'password';
	confirmPassword.name = 'confirm-password';
	confirmPassword.required = true;
	confirmPassword.placeholder = 'Confirm Password';
	label.appendChild(confirmPassword);
	paragraph.appendChild(label);
	extraFields.appendChild(paragraph);

	paragraph = createParagraph();
	label = createLabel('First Name');
	firstName.type = 'text';
	firstName.name = 'first-name';
	firstName.required = true;
	firstName.placeholder = 'First Name';
	label.appendChild(firstName);
	paragraph.appendChild(label);
	extraFields.appendChild(paragraph);

	paragraph = createParagraph();
	label = createLabel('Last Name');
	lastName.type = 'text';
	lastName.name = 'last-name';
	lastName.required = true;
	lastName.placeholder = 'Last Name';
	label.appendChild(lastName);
	paragraph.appendChild(label);
	extraFields.appendChild(paragraph);

	const registerButton = document.createElement('button');
	registerButton.type = 'button';
	registerButton.textContent = 'Register to sign in';
	registerButton.classList.add('submit');

	const extraFieldsContainer = document.createElement('div');
	extraFieldsContainer.appendChild(extraFields);
	extraFieldsContainer.appendChild(registerButton);

	const haveNoAccountButton = createToggleButton(noAccount);
	loginForm.after(haveNoAccountButton);
	haveNoAccountButton.after(message);

	const haveAccountButton = createToggleButton(hasAccount);

	submitButton.addEventListener('click', () => {
		void hit('submit button clicked');
	});

	haveNoAccountButton.addEventListener('click', () => {
		void hit('switch to register');
		clearMessages();
		clearRegistrationFields();
		loginForm.removeChild(submitButton);
		loginForm.removeChild(forgotPasswordButton);
		haveNoAccountButton.replaceWith(haveAccountButton);
		loginForm.appendChild(extraFieldsContainer);
	});

	haveAccountButton.addEventListener('click', () => {
		void hit('switch to login');
		clearMessages();
		clearRegistrationFields();
		loginForm.appendChild(submitButton);
		loginForm.appendChild(forgotPasswordButton);
		haveAccountButton.replaceWith(haveNoAccountButton);
		extraFieldsContainer.remove();
	});

	registerButton.addEventListener('click', async () => {
		void hit('register button clicked');
		clearMessages();
		const errors = getError(firstName, lastName, emailInput, passwordInput, confirmPassword);
		if (errors) {
			errors.forEach(([, error]) => addMessage(message, error));
			return;
		}
		registerButton.disabled = true;
		try {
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
			if (!response.ok) {
				addMessage(message, 'Registration failed');
				return;
			}
			const data = await response.json();
			if (!data.error) {
				void hit('register success');
				loginForm.submit();
			} else {
				void hit('register error');
				addMessage(message, data.error);
			}
		} catch {
			addMessage(message, 'Registration failed. Check your connection and try again.');
		} finally {
			registerButton.disabled = false;
		}
	});

	forgotPasswordButton.addEventListener('click', async () => {
		void hit('forgot password');
		clearMessages();
		const error = getEmailError(emailInput);
		if (error) {
			addMessage(message, error);
			return;
		}
		forgotPasswordButton.disabled = true;
		try {
			const response = await fetch('/forget-password', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					email: emailInput.value,
				}),
			});
			if (!response.ok) {
				addMessage(message, 'Forgot password request failed');
				return;
			}
			const data = await response.json();
			if (!data.error) {
				void hit('forgot password success');
				const successMessages = [
					'please check your inbox within 30 minutes and follow the link to reset your password',
				];
				if (data.message) {
					successMessages.unshift(data.message);
				}
				successMessages.forEach((msg) => addMessage(message, msg, 'success'));
			} else {
				void hit('forgot password error');
				addMessage(message, data.error);
			}
		} catch {
			addMessage(message, 'Forgot password request failed. Check your connection and try again.');
		} finally {
			forgotPasswordButton.disabled = false;
		}
	});

	hit();
};

init();
