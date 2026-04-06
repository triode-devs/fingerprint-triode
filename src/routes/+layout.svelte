<script>
	import '../app.css';
	import { page } from '$app/stores';
	import { hideNavBar } from '$lib/stores/navStore';
	import { 
		LayoutDashboard, 
		Fingerprint, 
		Users, 
		History, 
		Smartphone, 
		User, 
		Bell 
	} from 'lucide-svelte';
	
	let { children } = $props();

	// Derived states from $page to highlight active icons
	let currentPath = $derived($page.url.pathname);
	
	const navItems = [
		{ path: '/', label: 'Feed', icon: LayoutDashboard },
		{ path: '/attendance', label: 'Log', icon: History },
		{ path: '/enrol', label: 'Enrol', icon: Fingerprint, centerpiece: true },
		{ path: '/users', label: 'Users', icon: Users },
		{ path: '/devices', label: 'Devices', icon: Smartphone }
	];

	// Date & Time State for header — updates every minute
	let currentDateTime = $state(new Date());
	let timeStr = $derived(
		currentDateTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
	);
	let dateStr = $derived(currentDateTime.toLocaleDateString());

	$effect(() => {
		const timer = setInterval(() => (currentDateTime = new Date()), 60000);
		return () => clearInterval(timer);
	});
</script>

<svelte:head>
	<title>Fingerprint Attendance</title>
	<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
</svelte:head>

<div class="min-h-screen bg-gray-50/50 pb-24">
	<!-- Top App Bar -->
	<header
		class="fixed top-0 left-0 z-20 flex w-full flex-col gap-4 border-b border-gray-100 bg-white/95 px-6 pt-10 pb-4 transition-all"
	>
		<div class="flex items-center justify-between pt-2">
			<div>
				<p class="text-xs font-semibold tracking-wider text-gray-500 uppercase">
					{dateStr}
				</p>
				<div class="flex items-baseline gap-2">
					<h1 class="text-xl font-bold text-zinc-900">
						{#if currentPath === '/'} Dashboard {/if}
						{#if currentPath === '/enrol'} Enrol User {/if}
						{#if currentPath.startsWith('/users')} User Registry {/if}
						{#if currentPath.startsWith('/attendance')} Attendance Log {/if}
						{#if currentPath.startsWith('/devices')} Device Manager {/if}
					</h1>
					<span class="text-xs font-medium text-gray-400">{timeStr}</span>
				</div>
			</div>
			<div class="flex items-center gap-3">
				<button class="relative rounded-full bg-gray-50 p-2 text-gray-500 hover:bg-gray-100 transition-colors">
					<Bell class="w-5 h-5" />
					<span class="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
				</button>
				<div
					class="h-10 w-10 overflow-hidden rounded-full border-2 border-white shadow-sm ring-2 ring-blue-100 group transition-transform active:scale-95"
				>
					<img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="User" />
				</div>
			</div>
		</div>
	</header>

	<!-- Main Content Wrapper -->
	<main class="w-full">
		{@render children()}
	</main>

	<!-- Bottom Navigation Bar -->
	{#if !$hideNavBar}
		<nav class="fixed bottom-0 left-0 right-0 z-50 flex h-[4.5rem] items-center justify-around border-t border-gray-100 bg-white/95 px-4 backdrop-blur-md transition-all sm:h-20 lg:mx-auto lg:max-w-md lg:rounded-t-3xl lg:border-x lg:shadow-2xl">
			{#each navItems as item}
				{#if item.centerpiece}
					<a
						href={item.path}
						class="relative flex -translate-y-6 flex-col items-center gap-1"
					>
						<div 
							class={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-xl transition-all active:scale-90 ${
								currentPath === item.path 
								? 'bg-zinc-900 text-white shadow-zinc-900/20' 
								: 'bg-white text-zinc-900 border border-gray-100'
							}`}
						>
							<item.icon class="w-6 h-6" />
						</div>
						<span class={`mt-1 text-[10px] font-bold uppercase tracking-tight transition-colors ${
							currentPath === item.path ? 'text-zinc-900' : 'text-gray-400'
						}`}>
							{item.label}
						</span>
					</a>
				{:else}
					<a
						href={item.path}
						class={`flex flex-col items-center gap-1.5 px-3 py-2 transition-all active:scale-90 ${
							currentPath === item.path ? 'text-zinc-900' : 'text-gray-400 hover:text-gray-600'
						}`}
					>
						<div class="relative">
							<item.icon class={`w-6 h-6 transition-all ${
								currentPath === item.path ? 'scale-110' : ''
							}`} />
							{#if currentPath === item.path}
								<span class="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-zinc-900"></span>
							{/if}
						</div>
						<span class={`text-[10px] font-bold uppercase tracking-tight ${
							currentPath === item.path ? 'text-zinc-900' : 'text-gray-400'
						}`}>
							{item.label}
						</span>
					</a>
				{/if}
			{/each}
		</nav>
	{/if}
</div>

<style>
	:global(body) {
		-webkit-tap-highlight-color: transparent;
	}
	:global(.no-scrollbar::-webkit-scrollbar) {
		display: none;
	}
	:global(.no-scrollbar) {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
</style>
