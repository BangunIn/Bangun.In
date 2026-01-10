/**
 * AI Generation Manager
 * 
 * Centralized manager for all AI generation tasks.
 * Handles job queuing, progress tracking, and result caching.
 */

export interface GenerationJob {
    id: string
    type: 'text-to-3d' | 'texture' | 'optimize'
    status: 'pending' | 'processing' | 'completed' | 'failed'
    prompt?: string
    progress: number
    startTime: number
    endTime?: number
    result?: any
    error?: string
}

export interface GenerationOptions {
    style?: 'realistic' | 'cartoon' | 'low-poly' | 'stylized'
    detailLevel?: 'low' | 'medium' | 'high'
    targetPolyCount?: number
}

class AIGenerationManager {
    private jobs: Map<string, GenerationJob> = new Map()
    private demoMode: boolean = true // Set to false when backend is ready
    private requestCount: number = 0
    private maxRequestsPerHour: number = 10

    /**
     * Generate 3D model from text prompt
     */
    async generateFromText(prompt: string, options: GenerationOptions = {}): Promise<string> {
        // Check rate limit
        if (this.requestCount >= this.maxRequestsPerHour) {
            throw new Error('Rate limit exceeded. Please try again in an hour.')
        }

        const jobId = `job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

        const job: GenerationJob = {
            id: jobId,
            type: 'text-to-3d',
            status: 'pending',
            prompt,
            progress: 0,
            startTime: Date.now()
        }

        this.jobs.set(jobId, job)
        this.requestCount++

        console.log(`🤖 AI Generation started: "${prompt}"`)
        console.log(`Job ID: ${jobId}`)
        console.log(`Style: ${options.style || 'realistic'}`)

        if (this.demoMode) {
            // Demo mode: Simulate generation
            this.simulateGeneration(jobId, prompt, options)
        } else {
            // Production mode: Call backend API
            this.callBackendAPI(jobId, prompt, options)
        }

        return jobId
    }

    /**
     * Check generation status
     */
    getJobStatus(jobId: string): GenerationJob | null {
        return this.jobs.get(jobId) || null
    }

    /**
     * Cancel a generation job
     */
    cancelJob(jobId: string): boolean {
        const job = this.jobs.get(jobId)
        if (job && job.status === 'processing') {
            job.status = 'failed'
            job.error = 'Cancelled by user'
            console.log(`❌ Job ${jobId} cancelled`)
            return true
        }
        return false
    }

    /**
     * Get all jobs
     */
    getAllJobs(): GenerationJob[] {
        return Array.from(this.jobs.values())
    }

    /**
     * Clear completed jobs
     */
    clearCompleted() {
        this.jobs.forEach((job, id) => {
            if (job.status === 'completed' || job.status === 'failed') {
                this.jobs.delete(id)
            }
        })
    }

    /**
     * Simulate generation in demo mode
     */
    private async simulateGeneration(jobId: string, prompt: string, options: GenerationOptions) {
        const job = this.jobs.get(jobId)!

        job.status = 'processing'

        // Simulate progress over 5 seconds
        for (let i = 0; i <= 100; i += 10) {
            await new Promise(resolve => setTimeout(resolve, 500))
            job.progress = i

            if (i === 30) console.log(`📊 Analyzing prompt...`)
            if (i === 60) console.log(`🎨 Generating geometry...`)
            if (i === 90) console.log(`✨ Applying materials...`)
        }

        job.status = 'completed'
        job.endTime = Date.now()
        job.progress = 100

        // In demo mode, return a simple primitive as "result"
        const proceduralType = this.getProceduralType(prompt)
        job.result = {
            type: 'demo',
            primitive: proceduralType || this.getPrimitiveForPrompt(prompt),
            proceduralType: proceduralType,
            color: this.getColorFromPrompt(prompt),
            message: `Demo: Generated "${prompt}"`
        }

        console.log(`✅ Job ${jobId} completed (demo mode)`)
        console.log(`💡 Enable production mode by connecting to backend API`)
    }

    /**
     * Get appropriate primitive based on prompt keywords
     */
    private getPrimitiveForPrompt(prompt: string): 'cube' | 'sphere' | 'cylinder' | 'cone' | 'torus' {
        const lower = prompt.toLowerCase()

        // Sphere keywords (including fruits, balls, etc.)
        if (lower.includes('ball') || lower.includes('sphere') || lower.includes('round') ||
            lower.includes('apple') || lower.includes('orange') || lower.includes('fruit')) {
            return 'sphere'
        }
        // Cylinder keywords
        if (lower.includes('cylinder') || lower.includes('barrel') || lower.includes('pipe')) {
            return 'cylinder'
        }
        // Cone keywords
        if (lower.includes('cone') || lower.includes('pyramid') || lower.includes('point')) {
            return 'cone'
        }
        // Torus keywords
        if (lower.includes('ring') || lower.includes('donut') || lower.includes('torus')) {
            return 'torus'
        }

        return 'cube' // Default
    }

    /**
     * Extract color from prompt
     */
    private getColorFromPrompt(prompt: string): string {
        const lower = prompt.toLowerCase()

        // Common color keywords
        if (lower.includes('red')) return '#ff0000'
        if (lower.includes('blue')) return '#0000ff'
        if (lower.includes('green')) return '#00ff00'
        if (lower.includes('yellow')) return '#ffff00'
        if (lower.includes('orange')) return '#ffa500'
        if (lower.includes('purple') || lower.includes('violet')) return '#800080'
        if (lower.includes('pink')) return '#ff69b4'
        if (lower.includes('brown')) return '#8b4513'
        if (lower.includes('black')) return '#000000'
        if (lower.includes('white')) return '#ffffff'
        if (lower.includes('gray') || lower.includes('grey')) return '#808080'

        return '#888888' // Default gray
    }

    /**
     * Detect if prompt requests procedural geometry (special models)
     */
    private getProceduralType(prompt: string): 'apple' | 'orange' | 'banana' | null {
        const lower = prompt.toLowerCase()

        if (lower.includes('apple')) return 'apple'
        if (lower.includes('orange')) return 'orange'
        if (lower.includes('banana')) return 'banana'

        return null
    }

    /**
     * Call backend API (production mode)
     */
    private async callBackendAPI(jobId: string, prompt: string, options: GenerationOptions) {
        const job = this.jobs.get(jobId)!
        job.status = 'processing'

        try {
            const response = await fetch('http://localhost:3001/api/generate-3d', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt, options })
            })

            if (!response.ok) {
                throw new Error(`API error: ${response.statusText}`)
            }

            const data = await response.json()

            // Poll for completion
            await this.pollGenerationStatus(jobId, data.taskId)

        } catch (error) {
            job.status = 'failed'
            job.error = error instanceof Error ? error.message : 'Unknown error'
            job.endTime = Date.now()
            console.error(`❌ Generation failed:`, error)
        }
    }

    /**
     * Poll backend for generation status
     */
    private async pollGenerationStatus(jobId: string, taskId: string) {
        const job = this.jobs.get(jobId)!
        const maxPolls = 60 // 5 minutes max
        let polls = 0

        while (polls < maxPolls) {
            await new Promise(resolve => setTimeout(resolve, 5000)) // Poll every 5s
            polls++

            try {
                const response = await fetch(`http://localhost:3001/api/status/${taskId}`)
                const data = await response.json()

                job.progress = data.progress || 0

                if (data.status === 'completed') {
                    job.status = 'completed'
                    job.result = data.result
                    job.endTime = Date.now()
                    console.log(`✅ Job ${jobId} completed`)
                    break
                }

                if (data.status === 'failed') {
                    job.status = 'failed'
                    job.error = data.error
                    job.endTime = Date.now()
                    break
                }

            } catch (error) {
                console.error('Polling error:', error)
            }
        }

        if (polls >= maxPolls) {
            job.status = 'failed'
            job.error = 'Generation timeout'
            job.endTime = Date.now()
        }
    }

    /**
     * Toggle demo mode
     */
    setDemoMode(enabled: boolean) {
        this.demoMode = enabled
        console.log(`🎭 Demo mode: ${enabled ? 'ON' : 'OFF'}`)
    }

    /**
     * Check if demo mode is active
     */
    isDemoMode(): boolean {
        return this.demoMode
    }
}

// Singleton instance
export const aiGenerationManager = new AIGenerationManager()
