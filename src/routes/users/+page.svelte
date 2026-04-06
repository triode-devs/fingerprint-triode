<script>
	import { 
		Search, 
		Users as UsersIcon, 
		IdCard, 
		ShieldCheck, 
		ShieldAlert, 
		Trash2, 
		Smartphone, 
		Fingerprint,
		MoreVertical,
		ChevronRight
	} from 'lucide-svelte';

	import { onMount } from 'svelte';

	let searchText = $state('');
	let users = $state([]);
	let isLoading = $state(true);

	onMount(fetchUsers);

	let filteredUsers = $derived(
		users.filter(u => 
			u.name.toLowerCase().includes(searchText.toLowerCase()) || 
			u.employee_id.toLowerCase().includes(searchText.toLowerCase())
		)
	);

	async function fetchUsers() {
		isLoading = true;
		try {
			const res = await fetch('/api/users');
			const data = await res.json();
			if (data.status) users = data.users;
		} catch (e) {
			console.error('Failed to fetch users', e);
		} finally {
			isLoading = false;
		}
	}

	async function toggleActive(userId) {
		// Mock logic or actual update API
		const user = users.find(u => u.id === userId);
		if (user) user.active = user.active ? 0 : 1;
	}

	async function deleteUser(userId) {
		if (confirm('Are you sure? This will also unregister from the scanner.')) {
			try {
				const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
				const data = await res.json();
				if (data.status) {
					users = users.filter(u => u.id !== userId);
				}
			} catch (e) {
				alert('Failed to delete user');
			}
		}
	}
</script>

<div class="mt-32 px-6 pb-24">
	<!-- Search & Stats -->
	<div class="flex items-center gap-4">
		<div class="group relative flex flex-1 items-center rounded-2xl border border-gray-100 bg-white px-4 shadow-sm transition-all focus-within:ring-4 focus-within:ring-zinc-900/5">
			<Search class="text-xl text-gray-400" />
			<input
				type="text"
				placeholder="Search User by Name or ID..."
				bind:value={searchText}
				class="h-12 w-full bg-transparent px-3 text-sm text-zinc-800 outline-none placeholder:text-gray-400"
			/>
		</div>
		<div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-lg shadow-zinc-900/20">
			<UsersIcon class="w-5 h-5" />
		</div>
	</div>

	<!-- User List Area -->
	<div class="mt-8 space-y-4">
		<div class="flex items-center justify-between">
			<h2 class="text-xs font-bold uppercase tracking-widest text-gray-400">Registry ({filteredUsers.length})</h2>
			<button class="text-xs font-bold text-zinc-900 flex items-center gap-1 hover:underline">
				Filter <ChevronRight class="w-3 h-4" />
			</button>
		</div>

		{#if isLoading}
			<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
				<div class="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900 mb-4"></div>
				<p class="text-sm font-medium">Loading Registry...</p>
			</div>
		{:else if filteredUsers.length === 0}
			<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
				<UsersIcon class="w-12 h-12 mb-3" />
				<p class="text-sm font-medium">No users found</p>
			</div>
		{:else}
			{#each filteredUsers as user (user.id)}
				<div class="flex flex-col rounded-4xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md">
					<div class="flex items-center justify-between">
						<div class="flex items-center gap-4">
							<div class="relative">
								<div class="h-14 w-14 overflow-hidden rounded-2xl bg-gray-50 flex items-center justify-center">
									<img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}`} alt={user.name} />
								</div>
								{#if user.active}
									<span class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-white ring-1 ring-green-100"></span>
								{:else}
									<span class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-red-500 border-2 border-white ring-1 ring-red-100"></span>
								{/if}
							</div>
							<div>
								<h3 class="text-base font-bold text-zinc-900">{user.name}</h3>
								<p class="text-xs font-medium text-gray-400 flex items-center gap-1">
									<IdCard class="w-3 h-3 text-zinc-300" />
									{user.employee_id} • Finger {user.finger_id}
								</p>
							</div>
						</div>
						<div class="flex items-center gap-2">
							<button 
								onclick={() => toggleActive(user.id)}
								class={`p-2 rounded-xl border transition-all ${user.active ? 'bg-green-50/50 border-green-100 text-green-600' : 'bg-red-50/50 border-red-100 text-red-600'}`}
							>
								{#if user.active} <ShieldCheck class="w-5 h-5" /> {:else} <ShieldAlert class="w-5 h-5" /> {/if}
							</button>
							<button 
								onclick={() => deleteUser(user.id)}
								class="p-2 rounded-xl border border-gray-100 bg-gray-50/50 text-gray-400 hover:text-red-600 transition-all active:scale-90"
							>
								<Trash2 class="w-5 h-5" />
							</button>
						</div>
					</div>

					<div class="mt-6 flex items-center justify-between border-t border-gray-50 pt-4">
						<div class="flex items-center gap-4">
							<div class="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase">
								<Smartphone class="w-3 h-3" />
								{user.device}
							</div>
						</div>
						<span class="text-[10px] font-bold text-zinc-400 uppercase">
							Enrolled {user.joined}
						</span>
					</div>
				</div>
			{/each}
		{/if}
	</div>
</div>
