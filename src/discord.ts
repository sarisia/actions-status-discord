import * as github from '@actions/github'
import { formatEvent } from './format'
import { Context, Inputs, statusOpts } from './input'
import { logDebug } from './utils'
import { fitContent, fitEmbed } from './validate'

export function getDiscordPayload(inputs: Readonly<Inputs>, ctx: Context = github.context): Object {
    const { owner, repo } = ctx.repo
    const { eventName, ref, workflow, actor, payload, serverUrl, runId } = ctx
    const repoURL = `${serverUrl}/${owner}/${repo}`
    const workflowURL = `${repoURL}/actions/runs/${runId}`

    logDebug(JSON.stringify(payload))

    const eventFieldTitle = `Event - ${eventName}`
    const eventDetail = formatEvent(eventName, payload)

    let embed: { [key: string]: any } = {
        color: inputs.color === undefined ? statusOpts[inputs.status].color : inputs.color
    }

    if (!inputs.notimestamp) {
        embed.timestamp = (new Date()).toISOString()
    }

    // title
    if (inputs.title) {
        embed.title = inputs.title
    }

    if (inputs.url) {
        embed.url = inputs.url
    }

    if (inputs.image) {
        embed.image = {
            url: inputs.image
        }
    }

    if (!inputs.noprefix) {
        embed.title = statusOpts[inputs.status].status + (embed.title ? `: ${embed.title}` : '')
    }

    if (inputs.description) {
        embed.description = inputs.description
    }

    if (!inputs.nocontext) {
        embed.fields = [
            {
                name: 'Repository',
                value: `[${owner}/${repo}](${repoURL})`,
                inline: true
            },
            {
                name: 'Ref',
                value: ref,
                inline: true
            },
            {
                name: eventFieldTitle,
                value: eventDetail,
                inline: false
            },
            {
                name: 'Triggered by',
                value: actor,
                inline: true
            },
            {
                name: 'Workflow',
                value: `[${workflow}](${workflowURL})`,
                inline: true
            }
        ]
    }

    let discord_payload: any = {
        embeds: [fitEmbed(embed)]
    }
    logDebug(`embed: ${JSON.stringify(embed)}`)

    if (inputs.username) {
        discord_payload.username = inputs.username
    }
    if (inputs.avatar_url) {
        discord_payload.avatar_url = inputs.avatar_url
    }
    if (inputs.content) {
        discord_payload.content = fitContent(inputs.content)
    }

    return discord_payload
}
