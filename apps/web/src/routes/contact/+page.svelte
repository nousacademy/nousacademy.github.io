<script lang="ts">
	import { tick } from 'svelte';
	import { PUBLIC_API_BASE } from '$env/static/public';
	import Seo from '$lib/components/Seo.svelte';
	import { SITE_URL } from '$lib/seo';

	const CONTACT_EMAIL = 'shuffling-skimpily30@bravealias.com';
	const FORM_ENDPOINT = `${PUBLIC_API_BASE}/api/v1/contact`;

	const description =
		'Contact Nous Academy about the symbolic anatomy atlas, store orders, articles, or collaborations.';

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'ContactPage',
		name: 'Contact — Nous Academy',
		url: `${SITE_URL}/contact`,
		description,
		isPartOf: { '@type': 'WebSite', name: 'Nous Academy', url: SITE_URL }
	};

	let name = '';
	let email = '';
	let subject = '';
	let message = '';
	let error = '';
	let submitting = false;
	let sent: { name: string; email: string } | null = null;
	let successHeading: HTMLElement;

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		submitting = true;
		const controller = new AbortController();
		const timeout = setTimeout(() => controller.abort(), 15000);
		try {
			const payload = {
				name: name.trim(),
				email: email.trim(),
				subject: subject.trim(),
				message: message.trim()
			};
			const res = await fetch(FORM_ENDPOINT, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
				body: JSON.stringify(payload),
				signal: controller.signal
			});
			const data = await res.json().catch(() => null);
			if (!res.ok) {
				throw new Error(
					typeof data?.error?.message === 'string' && data.error.message
						? data.error.message
						: 'Could not send your message. Please try again.'
				);
			}
			sent = { name: payload.name, email: payload.email };
			await tick();
			successHeading?.focus();
		} catch (err) {
			error =
				err instanceof DOMException && err.name === 'AbortError'
					? 'The message service took too long to respond. Please try again or email directly.'
					: err instanceof Error
						? err.message
						: 'Could not send your message. Please try again.';
		} finally {
			clearTimeout(timeout);
			submitting = false;
		}
	}

	function mailtoHref(): string {
		const mailSubject = subject.trim() || 'Nous Academy contact';
		const body = `Name: ${name.trim()}\nEmail: ${email.trim()}\nSubject: ${subject.trim()}\n\n${message.trim()}`;
		return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(body)}`;
	}

	function sendAnother() {
		name = '';
		email = '';
		subject = '';
		message = '';
		error = '';
		sent = null;
	}
</script>

<Seo
	title="Contact — Nous Academy"
	{description}
	path="/contact"
	{jsonLd}
/>

<section class="contact">
	<div class="card">
		{#if sent}
			<div class="success" role="status" aria-live="polite">
				<div class="success-mark" aria-hidden="true">✓</div>
				<p class="eyebrow">Nous Academy</p>
				<h1 class="success-title" tabindex="-1" bind:this={successHeading}>Message sent</h1>
				<p class="success-copy">
					Thanks, {sent.name}. Your message is on its way — we&apos;ll reply to
					<strong>{sent.email}</strong>.
				</p>
				<button class="submit" type="button" on:click={sendAnother}>Send another message</button>
			</div>
		{:else}
			<p class="eyebrow">Nous Academy</p>
			<h1>Contact</h1>
			<p class="sub">
				Questions about the atlas, an order, or a collaboration? Send a note and we&apos;ll get
				back to you.
			</p>
			<p class="required-note"><span aria-hidden="true">*</span> Required fields</p>

			<form on:submit={onSubmit}>
				<div class="field-row">
					<label class="field" for="contact-name">
						<span>Name <span class="required" aria-hidden="true">*</span></span>
						<input
							id="contact-name"
							type="text"
							bind:value={name}
							autocomplete="name"
							required
						/>
					</label>

					<label class="field" for="contact-email">
						<span>Email <span class="required" aria-hidden="true">*</span></span>
						<input
							id="contact-email"
							type="email"
							bind:value={email}
							autocomplete="email"
							required
						/>
					</label>
				</div>

				<label class="field" for="contact-subject">
					<span>Subject <span class="required" aria-hidden="true">*</span></span>
					<input
						id="contact-subject"
						type="text"
						bind:value={subject}
						autocomplete="off"
						required
					/>
				</label>

				<label class="field" for="contact-message">
					<span>Message <span class="required" aria-hidden="true">*</span></span>
					<textarea id="contact-message" rows="6" bind:value={message} required></textarea>
				</label>

				{#if error}
					<p class="error" role="alert">
						{error}
						<a href={mailtoHref()}>Open in your email app instead</a>
					</p>
				{/if}

				<button class="submit" type="submit" disabled={submitting}>
					{submitting ? 'Sending…' : 'Send message'}
				</button>
			</form>

			<p class="direct">
				Or email directly at
				<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
			</p>
		{/if}
	</div>
</section>

<style>
	.contact {
		min-height: calc(100vh - 160px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 40px 16px;
		box-sizing: border-box;
		font-family:
			'Roboto',
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
	}

	.card {
		width: min(620px, 100%);
		background: #fff;
		border: 1px solid #e8e4dd;
		border-radius: 16px;
		padding: 28px;
		box-shadow: 0 10px 28px rgba(40, 32, 20, 0.08);
	}

	.eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: #8a8178;
	}

	h1 {
		margin: 8px 0 0;
		font-size: 1.5rem;
		font-weight: 500;
		color: #1d1a16;
	}

	.sub {
		margin: 8px 0 12px;
		font-size: 0.9rem;
		line-height: 1.5;
		color: #8a8178;
	}

	.required-note {
		margin: 0 0 16px;
		font-size: 0.78rem;
		color: #8a8178;
	}

	.required {
		color: #a5281b;
	}

	.field-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.field {
		display: block;
	}

	.field + .field,
	.field-row + .field {
		margin-top: 12px;
	}

	.field-row .field + .field {
		margin-top: 0;
	}

	.field span {
		display: block;
		margin-bottom: 6px;
		font-size: 0.8rem;
		color: #3d3832;
	}

	input,
	textarea {
		width: 100%;
		box-sizing: border-box;
		padding: 10px 12px;
		border: 1px solid #ddd6ca;
		border-radius: 8px;
		font: inherit;
		font-size: 0.95rem;
		color: #1d1a16;
		background: #fff;
	}

	textarea {
		resize: vertical;
		min-height: 140px;
	}

	input:focus-visible,
	textarea:focus-visible {
		outline: 2px solid #7a5c28;
		outline-offset: 1px;
		border-color: #7a5c28;
	}

	.error {
		margin: 12px 0 0;
		font-size: 0.85rem;
		color: #a5281b;
	}

	.error a {
		margin-left: 6px;
		color: inherit;
	}

	.submit {
		margin-top: 18px;
		width: 100%;
		padding: 10px 14px;
		border: none;
		border-radius: 8px;
		background: #1d1a16;
		color: #fff;
		font: inherit;
		font-size: 0.95rem;
		font-weight: 500;
		cursor: pointer;
	}

	.submit:hover {
		background: #3a2636;
	}

	.submit:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.direct {
		margin: 16px 0 0;
		font-size: 0.82rem;
		line-height: 1.5;
		color: #8a8178;
		text-align: center;
	}

	.direct a {
		color: #7a5c28;
	}

	.success {
		padding: 12px 4px;
		text-align: center;
	}

	.success-mark {
		width: 56px;
		height: 56px;
		margin: 0 auto 14px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		background: #eaf5ec;
		border: 1px solid #b9dfc1;
		color: #2e7d32;
		font-size: 1.6rem;
		font-weight: 600;
	}

	.success .eyebrow {
		color: #2e7d32;
	}

	.success-title {
		display: inline-block;
		font-size: 1.6rem;
	}

	.success-title:focus {
		outline: none;
	}

	.success-copy {
		margin: 12px auto 0;
		max-width: 430px;
		font-size: 0.95rem;
		line-height: 1.6;
		color: #3d3832;
	}

	.success-copy strong {
		font-weight: 500;
		color: #1d1a16;
	}

	.success .submit {
		max-width: 260px;
	}

	@media (max-width: 560px) {
		.contact {
			padding: 24px 12px;
		}

		.card {
			padding: 22px;
		}

		.field-row {
			grid-template-columns: 1fr;
		}

		.field-row .field + .field {
			margin-top: 12px;
		}
	}
</style>
