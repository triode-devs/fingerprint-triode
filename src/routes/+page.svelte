<script>
	import { onMount } from 'svelte';
	import { 
		LayoutDashboard, 
		ListChecks, 
		Activity, 
		UserCheck, 
		UserMinus, 
		Smartphone, 
		ChevronRight,
		Clock,
		ArrowRightLeft,
		Zap
	} from 'lucide-svelte';

	let stats = $state({
		totalIn: 0,
		totalOut: 0,
		activeDevices: 0
	});

	let liveLogs = $state([]);
	let isLoading = $state(true);

	onMount(async () => {
		await loadDashboardData();
		const interval = setInterval(loadDashboardData, 10000); // Refresh every 10s
		return () => clearInterval(interval);
	});

	async function loadDashboardData() {
		try {
			const res = await fetch('/api/attendance?limit=5');
			const data = await res.json();
			if (data.status) {
				liveLogs = data.logs.map(l => ({
					id: l.id,
					name: l.user_name,
					type: l.punch_type,
					time: new Date(l.punched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
					device: l.device_id
				}));
				
				// Basic stat calculation for today
				stats.totalIn = liveLogs.filter(l => l.type === 'IN').length; // This is a simplification
				stats.totalOut = liveLogs.filter(l => l.type === 'OUT').length;
				stats.activeDevices = 1; // Assuming 1 for now
			}
		} catch (e) {
			console.error('Dashboard load failed', e);
		} finally {
			isLoading = false;
		}
	}
</script>

<div class="mt-32 px-6 pb-4">
	<!-- Summary Statistics -->
	<div class="grid grid-cols-2 gap-4">
		<div class="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
			<div class="flex items-center gap-2 text-green-600 mb-2">
				<UserCheck class="w-4 h-4" />
				<span class="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total IN Today</span>
			</div>
			<p class="text-3xl font-bold text-zinc-900">{stats.totalIn}</p>
		</div>
		<div class="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
			<div class="flex items-center gap-2 text-blue-600 mb-2">
				<UserMinus class="w-4 h-4" />
				<span class="text-[10px] font-bold uppercase tracking-widest text-gray-400">Total OUT Today</span>
			</div>
			<p class="text-3xl font-bold text-zinc-900">{stats.totalOut}</p>
		</div>
	</div>

	<div class="mt-6 flex items-center justify-between">
		<h2 class="flex items-center gap-2 text-lg font-bold text-zinc-900">
			<Activity class="w-5 h-5 text-zinc-900" />
			Live Presence
		</h2>
		<span class="flex items-center gap-1 text-[10px] font-bold uppercase text-gray-400">
			<Zap class="w-3 h-3 text-amber-500" />
			Real-time
		</span>
	</div>

	<!-- System Connectivity Check -->
	<div class="mt-4 flex gap-4 overflow-x-auto no-scrollbar pb-2">
		{#each Array(stats.activeDevices) as _, i}
			<div class="shrink-0 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm min-w-[160px] max-w-[200px]">
				<div class="relative">
					<Smartphone class="w-8 h-8 text-zinc-500" />
					<div class="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-green-500 border-2 border-white animate-pulse"></div>
				</div>
				<div class="flex-1">
					<p class="text-xs font-bold text-zinc-900 truncate">Device ESP-0{i+1}</p>
					<p class="text-[10px] text-gray-400 font-medium">Main Hub</p>
				</div>
			</div>
		{/each}
	</div>

	<!-- Attendance Feed -->
	<div class="mt-6">
		<div class="mb-4 flex items-center justify-between">
			<p class="text-xs font-bold uppercase tracking-widest text-gray-400">Recent Activity Log</p>
			<a href="/attendance" class="text-xs font-bold text-zinc-900 flex items-center gap-1 hover:underline">
				View Log <ChevronRight class="w-3 h-4" />
			</a>
		</div>

		<div class="space-y-4">
			{#each liveLogs as log}
				<div class="flex items-center gap-4 overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-colors hover:bg-gray-50 active:scale-[0.98]">
					<div class={`h-12 w-12 shrink-0 overflow-hidden rounded-xl flex items-center justify-center ${log.type === 'IN' ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
						<ArrowRightLeft class="w-6 h-6" />
					</div>

					<div class="flex flex-1 flex-col items-start justify-center">
						<h3 class="text-sm font-bold text-zinc-900">{log.name}</h3>
						<div class="flex items-center gap-2 mt-0.5">
							<span class={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${log.type === 'IN' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
								{log.type}
							</span>
							<p class="text-[10px] font-medium text-gray-400 flex items-center gap-1 leading-none">
								<Smartphone class="w-2.5 h-2.5" />
								{log.device}
							</p>
						</div>
					</div>

					<div class="text-right">
						<p class="text-xs font-bold text-zinc-900 leading-none">{log.time}</p>
						<p class="text-[10px] font-medium text-gray-400 mt-1 flex items-center gap-1 justify-end leading-none">
							<Clock class="w-2.5 h-2.5" />
							Today
						</p>
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>
