import * as github from '@actions/github'
import * as constants from './constants'
import { formatEvent } from './format'
import { Context, Inputs, statusOpts } from './input'
import { escapeSlack, logDebug, logWarning } from './utils'
import { fitSlackBlocks, fitSlackText } from './validate'

interface MarkdownBlock {
    type: 'markdown'
    text: string
}

function markdown(text: string): MarkdownBlock {
    return { type: 'markdown', text }
}

function fields(...pairs: [string, string][]): Object {
    return {
        type: 'section',
        fields: pairs.map(([name, value]) => ({ type: 'mrkdwn', text: `*${name}*\n${value}` }))
    }
}

// Mirrors the Discord embed layout. Block Kit has no color bar, so blocks are wrapped in a colored attachment.
export function getSlackPayload(inputs: Readonly<Inputs>, ctx: Context = github.context): Object {
    const { owner, repo } = ctx.repo
    const { eventName, ref, workflow, actor, payload, serverUrl, runId } = ctx
    const repoURL = `${serverUrl}/${owner}/${repo}`
    const workflowURL = `${repoURL}/actions/runs/${runId}`

    const color = inputs.color === undefined ? statusOpts[inputs.status].color : inputs.color
    const markdownBlocks: MarkdownBlock[] = []
    const blocks: any[] = []

    let title = inputs.title
    if (!inputs.noprefix) {
        title = statusOpts[inputs.status].status + (title ? `: ${title}` : '')
    }
    if (title) {
        title = fitSlackText(title, constants.MAX_EMBED_TITLE_LENGTH, 'title')
        const block = markdown(inputs.url ? `**[${title}](${inputs.url})**` : `**${title}**`)
        markdownBlocks.push(block)
        blocks.push(block)
    }

    let descriptionBlock: MarkdownBlock | undefined
    if (inputs.description) {
        descriptionBlock = markdown(fitSlackText(inputs.description, constants.MAX_EMBED_DESCRIPTION_LENGTH, 'description'))
        markdownBlocks.push(descriptionBlock)
        blocks.push(descriptionBlock)
    }

    if (!inputs.nocontext) {
        const eventDetail = fitSlackText(formatEvent(eventName, payload), constants.MAX_EMBED_FIELD_VALUE_LENGTH, 'event detail')
        const eventBlock = markdown(`**Event - ${eventName}**\n${eventDetail}`)
        markdownBlocks.push(eventBlock)
        blocks.push(
            fields(
                ['Repository', `<${repoURL}|${owner}/${repo}>`],
                ['Ref', escapeSlack(ref)],
            ),
            eventBlock,
            fields(
                ['Triggered by', escapeSlack(actor)],
                ['Workflow', `<${workflowURL}|${escapeSlack(workflow)}>`],
            ),
        )
    }

    if (inputs.image) {
        blocks.push({ type: 'image', image_url: inputs.image, alt_text: 'image' })
    }

    if (!inputs.notimestamp) {
        const now = new Date()
        blocks.push({
            type: 'context',
            elements: [{
                type: 'mrkdwn',
                text: `<!date^${Math.floor(now.getTime() / 1000)}^{date_short_pretty} at {time}|${now.toISOString()}>`
            }]
        })
    }

    const attachment: { [key: string]: any } = {
        color: `#${color.toString(16).padStart(6, '0')}`,
        fallback: title || statusOpts[inputs.status].status,
    }
    if (blocks.length) {
        attachment.blocks = fitSlackBlocks(blocks)
    }

    const slack_payload: any = {
        attachments: [attachment]
    }
    if (inputs.content) {
        const content = fitSlackText(inputs.content, constants.MAX_WEBHOOK_CONTENT_LENGTH, 'content')
        const contentBlock = markdown(content)
        markdownBlocks.push(contentBlock)
        slack_payload.text = content
        slack_payload.blocks = [contentBlock]
    }
    if (inputs.username) {
        slack_payload.username = inputs.username
    }
    if (inputs.avatar_url) {
        slack_payload.icon_url = inputs.avatar_url
    }

    // Discord limits above keep the total under the cap unless `url` is huge
    const overflow = markdownBlocks.reduce((sum, b) => sum + b.text.length, 0) - constants.MAX_SLACK_MARKDOWN_TOTAL_LENGTH
    if (overflow > 0) {
        if (descriptionBlock) {
            descriptionBlock.text = fitSlackText(descriptionBlock.text, Math.max(descriptionBlock.text.length - overflow, 3), 'description')
        } else {
            logWarning(`slack markdown blocks must be shorter than ${constants.MAX_SLACK_MARKDOWN_TOTAL_LENGTH} in total, Slack may reject this payload`)
        }
    }

    logDebug(`slack payload: ${JSON.stringify(slack_payload)}`)
    return slack_payload
}
