document.addEventListener('DOMContentLoaded', () => {
    const runBtn = document.getElementById('run-sim');
    
    const soqlMeter = document.getElementById('soql-heap');
    const soqlStatus = document.getElementById('soql-status');
    const cursorMeter = document.getElementById('cursor-heap');
    const cursorStatus = document.getElementById('cursor-status');

    let isRunning = false;

    runBtn.addEventListener('click', () => {
        if (isRunning) return;
        isRunning = true;
        runBtn.disabled = true;
        runBtn.style.opacity = '0.5';

        // Reset
        soqlMeter.style.width = '0%';
        soqlMeter.style.backgroundColor = 'var(--accent)';
        soqlMeter.querySelector('.meter-text').innerText = 'Heap: 0MB';
        
        cursorMeter.style.width = '0%';
        cursorMeter.querySelector('.meter-text').innerText = 'Heap: 0MB';

        simulateSOQL();
        simulateCursor();
    });

    function simulateSOQL() {
        let heap = 0;
        soqlStatus.innerText = 'Querying 50,000 records...';
        
        const interval = setInterval(() => {
            heap += 15; // Rapidly filling heap
            
            if (heap > 100) {
                clearInterval(interval);
                soqlMeter.style.width = '100%';
                soqlMeter.style.backgroundColor = 'var(--danger)';
                soqlMeter.querySelector('.meter-text').innerText = '12MB+ (Limit Reached)';
                soqlStatus.innerText = 'System.LimitException: Apex heap size too large';
                soqlStatus.style.color = 'var(--danger)';
            } else {
                soqlMeter.style.width = `${heap}%`;
                const mb = ((heap / 100) * 12).toFixed(1);
                soqlMeter.querySelector('.meter-text').innerText = `Heap: ${mb}MB`;
                
                if (heap > 80) {
                    soqlMeter.style.backgroundColor = '#f97316'; // Warning orange
                }
            }
        }, 300);
    }

    function simulateCursor() {
        let chunk = 0;
        const totalChunks = 10;
        cursorStatus.style.color = 'var(--text-muted)';
        
        const interval = setInterval(() => {
            chunk++;
            cursorStatus.innerText = `Fetching Chunk ${chunk}/10 (200 records)...`;
            
            // Heap spikes slightly then clears (simulating garbage collection between queueables)
            cursorMeter.style.width = '15%';
            cursorMeter.querySelector('.meter-text').innerText = 'Heap: 1.8MB';
            
            setTimeout(() => {
                if (chunk < totalChunks) {
                    cursorMeter.style.width = '5%';
                    cursorMeter.querySelector('.meter-text').innerText = 'Heap: 0.6MB';
                }
            }, 400);

            if (chunk >= totalChunks) {
                clearInterval(interval);
                cursorStatus.innerText = 'Successfully processed 50,000 records!';
                cursorStatus.style.color = 'var(--success)';
                cursorMeter.style.width = '0%';
                cursorMeter.querySelector('.meter-text').innerText = 'Heap: 0MB (Cleaned)';
                
                isRunning = false;
                runBtn.disabled = false;
                runBtn.style.opacity = '1';
                runBtn.innerText = 'Run Again';
            }
        }, 1000); // Slower, steady processing to simulate async chunking
    }
});