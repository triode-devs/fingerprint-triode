<script>
	import { 
		Smartphone, 
		Activity, 
		MapPin, 
		Clock, 
		Radio, 
		ShieldCheck, 
		Plus, 
		Search,
		Cpu,
		Wifi,
		Battery
	} from 'lucide-svelte';

	import { onMount } from 'svelte';

	let devices = $state([]);
	let isLoading = $state(true);

	onMount(async () => {
		try {
			const res = await fetch('/api/devices');
			const data = await res.json();
			if (data.status) {
				const now = new Date();
				devices = data.devices.map(d => {
					const lastSeen = new Date(d.last_seen);
					const diffMins = Math.floor((now - lastSeen) / 60000);
					let status = diffMins < 5 ? 'online' : 'offline';
					let lastSeenText = diffMins < 1 ? 'Just now' : `${diffMins} mins ago`;
					if (diffMins > 60) lastSeenText = `${Math.floor(diffMins/60)} hours ago`;
					if (diffMins > 1440) lastSeenText = `${Math.floor(diffMins/1440)} days ago`;

					return {
						id: d.id,
						name: d.id, // Using ID as name if name not in DB
						location: d.location || 'Unknown',
						last_seen: lastSeenText,
						status: status
					};
				});
			}
		} catch (e) {
			console.error('Failed to fetch devices', e);
		} finally {
			isLoading = false;
		}
	});
</script>

<div class="mt-32 px-6 pb-24">
	<div class="mb-6 flex items-center justify-between">
		<h2 class="text-xs font-bold uppercase tracking-widest text-gray-400">Registered Devices ({devices.length})</h2>
		<button class="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-xs font-bold text-white shadow-lg shadow-zinc-900/20 active:scale-95">
			<Plus class="w-3.5 h-3.5" /> Register
		</button>
	</div>

	<div class="space-y-6">
		{#if isLoading}
			<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
				<div class="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900 mb-4"></div>
				<p class="text-sm font-medium">Loading Devices...</p>
			</div>
		{:else if devices.length === 0}
			<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
				<Cpu class="w-12 h-12 mb-3" />
				<p class="text-sm font-medium">No devices registered</p>
			</div>
		{:else}
			{#each devices as device}
			<div class="relative overflow-hidden rounded-4xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md">
				<div class="flex items-center justify-between">
					<div class="flex items-center gap-4">
						<div class="relative">
							<div class={`h-14 w-14 overflow-hidden rounded-2xl bg-zinc-50 flex items-center justify-center ${device.status === 'online' ? 'text-zinc-600' : 'text-gray-300'}`}>
								<Cpu class="w-8 h-8" />
							</div>
							{#if device.status === 'online'}
								<span class="absolute -top-1 -right-1 h-4 w-4 rounded-full border-4 border-white bg-green-500 shadow-sm animate-pulse"></span>
							{:else}
								<span class="absolute -top-1 -right-1 h-4 w-4 rounded-full border-4 border-white bg-gray-400 shadow-sm"></span>
							{/if}
						</div>
						<div>
							<h3 class="text-base font-bold text-zinc-900">{device.name}</h3>
							<p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{device.id}</p>
						</div>
					</div>
					<div class="flex flex-col items-end gap-1">
						<div class="flex items-center gap-1.5 text-[10px] font-bold text-gray-400">
							<Wifi class="w-3 h-3" /> 82%
						</div>
					</div>
				</div>

				<div class="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-gray-50/50 p-4">
					<div class="flex items-center gap-2">
						<MapPin class="w-4 h-4 text-gray-400" />
						<div>
							<p class="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Location</p>
							<p class="text-xs font-bold text-zinc-900 leading-tight">{device.location}</p>
						</div>
					</div>
					<div class="flex items-center gap-2">
						<Clock class="w-4 h-4 text-gray-400" />
						<div>
							<p class="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Last Seen</p>
							<p class="text-xs font-bold text-zinc-900 leading-tight">{device.last_seen}</p>
						</div>
					</div>
				</div>

				<div class="mt-4 flex items-center justify-between">
					<div class="flex items-center gap-2">
						<span class={`rounded-full px-2 py-0.5 text-[8px] font-bold uppercase ${device.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
							{device.status}
						</span>
						<span class="text-[10px] font-bold text-gray-300">•</span>
						<span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Firmware v2.4.1</span>
					</div>
					<button class="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline">
						Configure
					</button>
				</div>
			</div>
		{/each}
	{/if}
	</div>
</div>
