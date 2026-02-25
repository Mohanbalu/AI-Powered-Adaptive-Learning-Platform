import {
    HiCode,
    HiCollection,
    HiDatabase,
    HiChip,
    HiGlobeAlt,
    HiServer,
    HiTerminal,
    HiTemplate,
    HiShare,
    HiChatAlt2,
    HiLightningBolt,
    HiCalculator,
    HiShieldCheck,
    HiCube
} from 'react-icons/hi'

export const getTopicIcon = (topic) => {
    const lowerTopic = topic?.toLowerCase() || ''

    if (lowerTopic.includes('array') || lowerTopic.includes('string') || lowerTopic.includes('list')) {
        return <HiCollection className="w-6 h-6" />
    }
    if (lowerTopic.includes('tree') || lowerTopic.includes('graph') || lowerTopic.includes('node')) {
        return <HiShare className="w-6 h-6" /> // Network/Graph structure
    }
    if (lowerTopic.includes('database') || lowerTopic.includes('sql') || lowerTopic.includes('mongo')) {
        return <HiDatabase className="w-6 h-6" />
    }
    if (lowerTopic.includes('sort') || lowerTopic.includes('search') || lowerTopic.includes('algorithm')) {
        return <HiCalculator className="w-6 h-6" />
    }
    if (lowerTopic.includes('web') || lowerTopic.includes('html') || lowerTopic.includes('css') || lowerTopic.includes('react')) {
        return <HiGlobeAlt className="w-6 h-6" />
    }
    if (lowerTopic.includes('server') || lowerTopic.includes('api') || lowerTopic.includes('node')) {
        return <HiServer className="w-6 h-6" />
    }
    if (lowerTopic.includes('security') || lowerTopic.includes('auth')) {
        return <HiShieldCheck className="w-6 h-6" />
    }
    if (lowerTopic.includes('design') || lowerTopic.includes('system')) {
        return <HiTemplate className="w-6 h-6" />
    }
    if (lowerTopic.includes('communication') || lowerTopic.includes('interview')) {
        return <HiChatAlt2 className="w-6 h-6" />
    }
    if (lowerTopic.includes('dynamic') || lowerTopic.includes('recursion')) {
        return <HiLightningBolt className="w-6 h-6" />
    }
    if (lowerTopic.includes('pointer') || lowerTopic.includes('bit')) {
        return <HiChip className="w-6 h-6" />
    }
    if (lowerTopic.includes('stack') || lowerTopic.includes('queue')) {
        return <HiCube className="w-6 h-6" />
    }

    return <HiCode className="w-6 h-6" />
}
