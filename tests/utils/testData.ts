export function uniqueUsername(prefix = 'qa_user'): string {
    return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
}
