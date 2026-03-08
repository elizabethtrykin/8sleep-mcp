import { config as dotenvConfig } from 'dotenv';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { EightSleepFunctions } from './functions.js';
import { config } from './config.js';

dotenvConfig();

async function main() {
    const eightFunctions = new EightSleepFunctions();

    // Resolve userId: use configured value or discover via auth
    let cachedUserId: string | null = config.auth.userId || null;
    const getUserId = async (): Promise<string> => {
        if (!cachedUserId) {
            cachedUserId = await eightFunctions.getUserId();
        }
        return cachedUserId;
    };

    const server = new McpServer({
        name: "eight-sleep-mcp",
        version: "1.0.0"
    });

    // Define schemas for function parameters
    const temperatureSchema = {
        level: z.number(),
        duration: z.number().optional()
    };
    const sleepDataSchema = {
        startDate: z.string(),
        endDate: z.string().optional()
    };
    const dateSchema = {
        date: z.string()
    };

    // Add tools
    server.tool('getUsers', {}, async () => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getUsers()) }]
    }));

    server.tool('getTemperature', {}, async () => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getTemperature(await getUserId())) }]
    }));

    server.tool('setTemperature', temperatureSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.setTemperature(await getUserId(), args.level, args.duration)) }]
    }));

    server.tool('getSleepData', sleepDataSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getSleepData(await getUserId(), args.startDate, args.endDate)) }]
    }));

    server.tool('getHrv', dateSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getHrv(await getUserId(), args.date)) }]
    }));

    server.tool('getSleepScore', dateSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getSleepScore(await getUserId(), args.date)) }]
    }));

    server.tool('getSleepStages', dateSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getSleepStages(await getUserId(), args.date)) }]
    }));

    server.tool('getPresence', {}, async () => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getPresence(await getUserId())) }]
    }));

    // Base (elevation) control tools
    server.tool('getBaseStatus', {}, async () => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.getBaseStatus(await getUserId())) }]
    }));

    const baseAngleSchema = {
        torsoAngle: z.number(),
        legAngle: z.number()
    };
    server.tool('setBaseAngle', baseAngleSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.setBaseAngle(await getUserId(), args.torsoAngle, args.legAngle)) }]
    }));

    const basePresetSchema = {
        preset: z.enum(['sleep', 'relaxing', 'reading'])
    };
    server.tool('setBasePreset', basePresetSchema, async (args) => ({
        content: [{ type: 'text', text: JSON.stringify(await eightFunctions.setBasePreset(await getUserId(), args.preset)) }]
    }));

    const transport = new StdioServerTransport();
    await server.connect(transport);
}

main().catch(error => {
    process.exit(1);
});
