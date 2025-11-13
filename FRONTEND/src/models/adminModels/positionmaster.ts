
export interface Position {
    positionId: string,
    position: string,
    status: boolean | undefined,
    createdDate: Date,
    createId: string,
    updateDate?: Date,
    updateId?: string
}