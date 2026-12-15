const noAccount = "I don't have an account";
const hasAccount = 'I already have an account';
const register = document.getElementById('info-display');
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const submitButton = document.getElementById('submit-button');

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
const createError = () => {
	const error = document.createElement('p');
	error.textContent = '';
	error.classList.add('error');
	return error;
};

const validEmail = (eml) => eml.match(/^\w+([-+.]\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/);

const validPassword = (pwd) => pwd.match(/[a-z]+/i) && pwd.match(/\d+/) && pwd.length >= 10 && !pwd.match(/\s/);

const validName = (name) => name.match(/^[a-z]+$/i);

const getError = (firstName, lastName, email, password, confirmPassword) => {
	if (!validName(firstName)) return 'Invalid first name';
	if (!validName(lastName)) return 'Invalid last name';
	if (!validEmail(email)) return 'Invalid email';
	if (!validPassword(password))
		return 'password: minimum 10 characters, at least one English letter and one digit, no space';
	if (password !== confirmPassword) return 'Passwords do not match';
	return '';
};

const init = () => {
	const errorMessage = createError();

	const registerLink = createLink(noAccount);
	loginForm.after(registerLink);
	registerLink.after(errorMessage);

	const loginLink = createLink(hasAccount);
	loginLink.addEventListener('click', () => {
		window.location.reload();
	});

	registerLink.addEventListener('click', () => {
		loginForm.removeChild(submitButton);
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
			errorMessage.textContent = '';
			const error = getError(
				firstName.value,
				lastName.value,
				emailInput.value,
				passwordInput.value,
				confirmPassword.value
			);
			if (error) {
				errorMessage.textContent = error;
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
					loginForm.submit();
				} else {
					errorMessage.textContent = data.error;
				}
			} else {
				errorMessage.textContent = 'Registration failed';
			}
			registerButton.disabled = false;
		});
	});

	(async () => {
		await fetch('/request', {
			method: 'POST',
			body: new URLSearchParams({
				action: 'hits',
				uri: decodeURIComponent(window.location.href).substring(0, 100),
			}),
		});
	})();
};

init();
