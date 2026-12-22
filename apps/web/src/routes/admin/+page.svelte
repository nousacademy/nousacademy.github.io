<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { adminLogin, getAdminToken, setAdminToken } from '$lib/admin/auth';
	import { markInternalVisitor } from '$lib/analytics';

	let email = '';
	let password = '';
	let error = '';
	let submitting = false;

	onMount(() => {
		markInternalVisitor();
		if (getAdminToken()) goto('/admin/dashboard', { replaceState: true });
	});

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		error = '';
		submitting = true;
		try {
			const { token } = await adminLogin(email, password);
			setAdminToken(token);
			await goto('/admin/dashboard', { replaceState: true });
		} catch (err) {
			error = err instanceof Error ? err.message : 'Login failed.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Admin sign in · Nous Academy</title>
	<meta name="robots" content="noindex, nofollow, noarchive, nosnippet" />
	<meta name="googlebot" content="noindex, nofollow" />
</svelte:head>

<section class="login">
	<form class="card" on:submit={onSubmit}>
		<p class="eyebrow">Nous Academy</p>
		<h1>Admin sign in</h1>
		<p class="sub">Manage products and view analytics for the store.</p>

		<label class="field" for="admin-email">
			<span>Email</span>
			<input id="admin-email" type="email" bind:value={email} autocomplete="username" required />
		</label>

		<label class="field" for="admin-password">
			<span>Password</span>
			<input
				id="admin-password"
				type="password"
				bind:value={password}
				autocomplete="current-password"
				required
			/>
		</label>

		{#if error}
			<p class="error" role="alert">{error}</p>
		{/if}

		<button class="submit" type="submit" disabled={submitting}>
			{submitting ? 'Signing in…' : 'Sign in'}
		</button>
	</form>
</section>

<style>
	.login {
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
		width: min(400px, 100%);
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
		margin: 8px 0 20px;
		font-size: 0.9rem;
		line-height: 1.5;
		color: #8a8178;
	}

	.field {
		display: block;
	}

	.field + .field {
		margin-top: 12px;
	}

	.field span {
		display: block;
		margin-bottom: 6px;
		font-size: 0.8rem;
		color: #3d3832;
	}

	input {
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

	input:focus-visible {
		outline: 2px solid #5e35b1;
		outline-offset: 1px;
		border-color: #5e35b1;
	}

	.error {
		margin: 12px 0 0;
		font-size: 0.85rem;
		color: #a5281b;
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
		background: #5e35b1;
	}

	.submit:disabled {
		opacity: 0.6;
		cursor: default;
	}
</style>
