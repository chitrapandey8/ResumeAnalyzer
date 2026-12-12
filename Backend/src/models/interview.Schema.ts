import mongoose, { Document, Schema } from 'mongoose';

export enum Severity {
    low = "low",
    medium = "medium",
    high = "high",
}

/** @deprecated Use `Severity` instead. */
export const Severnity = Severity;

export interface ITechnicalQuestion {
    question: string;
    intention: string;
    answer: string;
}

/** @deprecated Use `ITechnicalQuestion` instead. */
export type ITechinalQuestion = ITechnicalQuestion;

export interface IBehaviouralQuestion {
    question: string;
    intention: string;
    answer: string;
}

export interface ISkill {
    skill: string;
    severity: Severity | "low" | "medium" | "high";
}

export interface IPreparation {
    day: number;
    focus: Severity | "low" | "medium" | "high";
    tasks: string;
}

export interface IInterview extends Document {
    jobDescription: string;
    resume?: string | undefined;
    selfDescription: string;
    matchScore?: number | undefined;
    technicalQuestion: ITechnicalQuestion[];
    behaviouralQuestion: IBehaviouralQuestion[];
    skillGap: ISkill[];
    preparationPlan: IPreparation[];
    user: mongoose.Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
}

export const technicalQuestionSchema = new Schema<ITechnicalQuestion>(
    {
        question: {
            type: String,
            required: true,
        },
        intention: {
            type: String,
            required: true,
        },
        answer: {
            type: String,
            required: true,
        },
    },
    {
        _id: false,
    }
);

export const behaviouralQuestionSchema = new Schema<IBehaviouralQuestion>(
    {
        question: {
            type: String,
            required: true,
        },
        intention: {
            type: String,
            required: true,
        },
        answer: {
            type: String,
            required: true,
        },
    },
    {
        _id: false,
    }
);

/** @deprecated Use `behaviouralQuestionSchema` instead. */
export const behviouralQuestionSchema = behaviouralQuestionSchema;

export const skillSchema = new Schema<ISkill>(
    {
        skill: {
            type: String,
            required: true,
        },
        severity: {
            type: String,
            enum: Object.values(Severity),
            required: true,
        },
    },
    {
        _id: false,
    }
);

export const preparationSchema = new Schema<IPreparation>(
    {
        day: {
            type: Number,
            required: true,
        },
        focus: {
            type: String,
            enum: Object.values(Severity),
            required: true,
        },
        tasks: {
            type: String,
            required: true,
        },
    },
    {
        _id: false,
    }
);

const interviewSchema = new Schema<IInterview>(
    {
        jobDescription: {
            type: String,
            required: true,
        },
        resume: {
            type: String,
        },
        selfDescription: {
            type: String,
            default: "",
        },
        matchScore: {
            type: Number,
            min: 0,
            max: 100,
        },
        technicalQuestion: {
            type: [technicalQuestionSchema],
            default: [],
        },
        behaviouralQuestion: {
            type: [behaviouralQuestionSchema],
            default: [],
        },
        skillGap: {
            type: [skillSchema],
            default: [],
        },
        preparationPlan: {
            type: [preparationSchema],
            default: [],
        },
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
    },
    {
        timestamps: true,
    }
);

export default mongoose.model<IInterview>("Interview", interviewSchema);
