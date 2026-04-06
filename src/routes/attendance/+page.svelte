<script>
	import { 
		History, 
		Filters, 
		Search, 
		Calendar, 
		Smartphone, 
		User, 
		ArrowRightLeft,
		Filter,
		ChevronDown
	} from 'lucide-svelte';

	import { onMount } from 'svelte';

	let logs = $state([]);
	let searchFilter = $state('');
	let isLoading = $state(true);

	onMount(async () => {
		try {
			const res = await fetch('/api/attendance?limit=100');
			const data = await res.json();
			if (data.status) {
				logs = data.logs.map(l => ({
					id: l.id,
					name: l.user_name,
					type: l.punch_type,
					time: new Date(l.punched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
					date: new Date(l.punched_at).toLocaleDateString(),
					device: l.device_id
				}));
			}
		} catch (e) {
			console.error('Failed to fetch attendance', e);
		} finally {
			isLoading = false;
		}
	});

	let filteredLogs = $derived(
		logs.filter(l => 
			l.name.toLowerCase().includes(searchFilter.toLowerCase())
		)
	);
</script>

<div class="mt-32 px-6 pb-24">
	<!-- Filter & Stats -->
	<div class="flex flex-col gap-4">
		<div class="flex items-center gap-4">
			<div class="group relative flex flex-1 items-center rounded-2xl border border-gray-100 bg-white px-4 shadow-sm transition-all focus-within:ring-4 focus-within:ring-zinc-900/5">
				<Search class="text-xl text-gray-400" />
				<input
					type="text"
					placeholder="Search User..."
					bind:value={searchFilter}
					class="h-12 w-full bg-transparent px-3 text-sm text-zinc-800 outline-none placeholder:text-gray-400"
				/>
			</div>
			<div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-lg shadow-zinc-900/20">
				<Filter class="w-5 h-5" />
			</div>
		</div>

		<div class="flex gap-2 mb-4 overflow-x-auto no-scrollbar scroll-smooth">
			{#each ['All Time', 'Today', 'Yesterday', 'This Week'] as t}
				<button 
					class={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold whitespace-nowrap transition-all duration-300 ${t === 'Today' ? 'scale-105 bg-white text-zinc-900 border border-zinc-900 shadow-md ring-1 ring-zinc-900/10' : 'border border-gray-100 bg-white/50 text-gray-400 hover:bg-white/80'}`}
				>
					{t}
				</button>
			{/each}
		</div>
	</div>

	<!-- Attendance Data Area -->
	<div class="mt-4 space-y-4">
		{#if isLoading}
			<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
				<div class="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900 mb-4"></div>
				<p class="text-sm font-medium">Loading History...</p>
			</div>
		{:else if filteredLogs.length === 0}
			<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
				<History class="w-12 h-12 mb-3" />
				<p class="text-sm font-medium">No logs found</p>
			</div>
		{:else}
			{#each filteredLogs as log (log.id)}
			<div class="group flex items-center justify-between rounded-2xl border border-dashed border-gray-200 bg-white p-4 shadow-sm transition-all hover:bg-zinc-900/5 hover:border-solid hover:border-zinc-900/10">
				<div class="flex items-center gap-4">
					<div class={`h-10 w-10 shrink-0 overflow-hidden rounded-xl flex items-center justify-center ${log.type === 'IN' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
						<ArrowRightLeft class="w-5 h-5" />
					</div>
					<div>
						<h3 class="text-xs font-bold text-zinc-900">{log.name}</h3>
						<p class="text-[10px] font-medium text-gray-400 flex items-center gap-1">
							<Smartphone class="w-2.5 h-2.5" />
							{log.device}
						</p>
					</div>
				</div>

				<div class="text-right">
					<p class="text-[10px] font-bold text-zinc-900 leading-none">{log.time}</p>
					<p class="text-[10px] font-medium text-gray-400 mt-1 flex items-center gap-1 justify-end leading-none">
						<Calendar class="w-2.5 h-2.5" />
						{log.date}
					</p>
				</div>
			</div>
		{/each}
	{/if}
	</div>
</div>
