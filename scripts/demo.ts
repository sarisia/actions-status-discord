// Posts the README usage samples to the webhooks in .env, e.g. to take screenshots.
// Without webhooks it only prints the payloads. See CONTRIBUTING.md.

import { existsSync } from 'node:fs'
import { Context, Inputs } from '../src/input'
import { getDiscordPayload } from '../src/discord'
import { getSlackPayload } from '../src/slack'
import push_branch from '../test/payload/push_branch.json' with { type: 'json' }
import release from '../test/payload/release/release.json' with { type: 'json' }

// variables already set in the shell take precedence over .env
if (existsSync('.env')) {
    process.loadEnvFile('.env')
}

const thinkingFace = 'https://raw.githubusercontent.com/aria-music/thinking-face-emoji/master/ariaThinkingFace.png'

const ctx: Context = {
    repo: { owner: 'sarisia', repo: 'actions-status-discord' },
    eventName: 'push',
    payload: push_branch,
    ref: 'refs/heads/main',
    workflow: 'CI',
    actor: 'sarisia',
    runId: 123123,
    serverUrl: 'https://github.com',
}

// action.yml defaults
const defaults: Inputs = {
    webhooks: [],
    status: 'success',
    content: '',
    title: ctx.workflow,
    description: '',
    image: '',
    color: undefined,
    url: '',
    username: '',
    avatar_url: '',
    nocontext: false,
    noprefix: false,
    notimestamp: false,
    ack_no_webhook: true,
}

// Keep in sync with README.md "Usage". "Using markdown" is the same as "No detail".
const samples: Record<string, Inputs> = {
    'Minimum': defaults,
    'Full options': {
        ...defaults,
        content: 'Hey <@316911818725392384> <@US1PSMA4D>',
        title: 'deploy',
        description: 'Build and deploy to GitHub Pages',
        image: thinkingFace,
        color: 0x0000ff,
        url: 'https://github.com/sarisia/actions-status-discord',
        username: 'GitHub Actions',
        avatar_url: thinkingFace,
    },
    'No detail': {
        ...defaults,
        nocontext: true,
        noprefix: true,
        title: 'New version of `software` is ready!',
        description: `Version \`${release.release.tag_name}\`\nClick [here](${release.release.html_url}) to download!`,
        color: 0xff91a4,
    },
}

async function send(name: string, webhook: string | undefined, payload: object) {
    console.log(`=== ${name}\n${JSON.stringify(payload, null, 2)}`)
    if (!webhook) {
        console.log('(webhook not set, skipped)')
        return
    }
    const res = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
    })
    console.log(`${name}: ${res.status} ${await res.text()}`)
    if (!res.ok) {
        process.exitCode = 1
    }
}

for (const [name, inputs] of Object.entries(samples)) {
    await send(`Discord: ${name}`, process.env.DISCORD_WEBHOOK, getDiscordPayload(inputs, ctx))
    await send(`Slack: ${name}`, process.env.SLACK_WEBHOOK, getSlackPayload(inputs, ctx))
}
