<script>
	import { onMount } from 'svelte';
	import { 
		Fingerprint, 
		User, 
		IdCard, 
		Smartphone, 
		CheckCircle2, 
		AlertCircle,
		ArrowRight,
		Clock,
		ChevronRight,
		UserCheck
	} from 'lucide-svelte';

	let requests = $state([]);
	let isLoading = $state(true);
	let confirmData = $state({ request_id: null, name: '', employee_id: '' });

	onMount(fetchRequests);

	async function fetchRequests() {
		isLoading = true;
		try {
			const res = await fetch('/api/enrol');
			const data = await res.json();
			if (data.status) requests = data.requests;
		} catch (e) {
			console.error('Failed to fetch requests', e);
		} finally {
			isLoading = false;
		}
	}

	async function confirmEnrolment() {
		if (!confirmData.name || !confirmData.employee_id) {
			alert('Please fill all details');
			return;
		}

		try {
			const res = await fetch('/api/enrol', {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(confirmData)
			});
			const result = await res.json();
			if (result.status) {
				alert(result.message);
				requests = requests.filter(r => r.id !== confirmData.request_id);
				confirmData = { request_id: null, name: '', employee_id: '' };
			}
		} catch (e) {
			alert('Confirmation failed');
		}
	}
</script>

<div class="mt-32 px-6 pb-24">
	<div class="relative overflow-hidden rounded-[2.5rem] bg-zinc-900 p-8 text-white shadow-2xl shadow-zinc-900/40">
		<div class="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl"></div>
		<div class="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl"></div>
		
		<div class="relative flex flex-col items-center text-center">
			<div class="mb-4 flex h-20 w-20 items-center justify-center rounded-4xl bg-white/10 backdrop-blur-md">
				<Fingerprint class="h-10 w-10 text-white" />
			</div>
			<h2 class="text-2xl font-bold">Enrolment Requests</h2>
			<p class="mt-2 text-sm text-gray-400">Confirm new biometric captures from devices</p>
		</div>
	</div>

	{#if confirmData.request_id}
		<div class="mt-8 space-y-6 animate-slide-up">
			<div class="flex items-center justify-between">
				<h3 class="text-xs font-bold uppercase tracking-widest text-gray-400">Complete Registration</h3>
				<button onclick={() => confirmData.request_id = null} class="text-xs font-bold text-red-500">Cancel</button>
			</div>

			<div class="space-y-4">
				<div class="relative group">
					<User class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-zinc-900" />
					<input 
						type="text" 
						placeholder="Full Name" 
						bind:value={confirmData.name}
						class="w-full h-14 pl-12 pr-6 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-zinc-900 outline-none focus:ring-4 focus:ring-zinc-900/5 transition-all"
					/>
				</div>
				<div class="relative group">
					<IdCard class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-zinc-900" />
					<input 
						type="text" 
						placeholder="Employee / Student ID" 
						bind:value={confirmData.employee_id}
						class="w-full h-14 pl-12 pr-6 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-zinc-900 outline-none focus:ring-4 focus:ring-zinc-900/5 transition-all"
					/>
				</div>
			</div>

			<button 
				onclick={confirmEnrolment}
				class="flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 text-lg font-bold text-white shadow-xl shadow-zinc-900/20 active:scale-95 transition-all"
			>
				Confirm & Active <UserCheck class="w-5 h-5" />
			</button>
		</div>
	{:else}
		<div class="mt-8 space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="text-xs font-bold uppercase tracking-widest text-gray-400">Incoming Requests ({requests.length})</h2>
				<button onclick={fetchRequests} class="text-xs font-bold text-zinc-900 flex items-center gap-1 hover:underline">
					Refresh
				</button>
			</div>

			{#if isLoading}
				<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50">
					<div class="h-8 w-8 animate-spin rounded-full border-4 border-zinc-200 border-t-zinc-900 mb-4"></div>
				</div>
			{:else if requests.length === 0}
				<div class="flex flex-col items-center justify-center py-20 text-gray-400 opacity-50 rounded-4xl border-2 border-dashed border-gray-100 bg-white">
					<Smartphone class="w-12 h-12 mb-3" />
					<p class="text-sm font-medium">No pending captures</p>
					<p class="text-[10px] mt-1 font-bold uppercase tracking-wider">Place finger on any device sensor</p>
				</div>
			{:else}
				{#each requests as req}
					<button 
						onclick={() => confirmData.request_id = req.id}
						class="flex w-full items-center justify-between rounded-[2rem] border border-gray-100 bg-white p-6 shadow-sm transition-all hover:bg-zinc-50 active:scale-95 text-left"
					>
						<div class="flex items-center gap-4">
							<div class="h-12 w-12 rounded-xl bg-zinc-900 flex items-center justify-center text-white">
								<Fingerprint class="w-6 h-6" />
							</div>
							<div>
								<h4 class="text-sm font-bold text-zinc-900">Finger ID: {req.finger_id}</h4>
								<p class="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1">
									<Smartphone class="w-3 h-3" /> {req.device_id}
								</p>
							</div>
						</div>
						<div class="text-right">
							<p class="text-[10px] font-bold text-zinc-900">PENDING</p>
							<p class="text-[10px] font-medium text-gray-400 mt-1 flex items-center gap-1">
								<Clock class="w-3 h-3" /> {new Date(req.requested_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
							</p>
						</div>
					</button>
				{/each}
			{/if}
		</div>
	{/if}
</div>
