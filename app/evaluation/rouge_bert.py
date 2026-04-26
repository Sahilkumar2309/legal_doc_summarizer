from typing import List, Dict
from rouge_score import rouge_scorer
from bert_score import score as bert_score


def compute_rouge_l(gen, ref):
    scorer = rouge_scorer.RougeScorer(['rougeL'], use_stemmer=True)

    scores = scorer.score(ref[0], gen[0])
    rouge_l = scores['rougeL']

    return {
        "precision": rouge_l.precision,
        "recall": rouge_l.recall,
        "f1": rouge_l.fmeasure
    }


def compute_bertscore(
    predictions: List[str],
    references: List[str],
    model_type: str = "distilbert-base-uncased"
) -> Dict[str, float]:
    P, R, F1 = bert_score(
        predictions,
        references,
        lang="en",
        model_type=model_type,
        device="cpu",
        verbose=False
    )

    return {
        "bertscore_precision": round(P.mean().item(), 4),
        "bertscore_recall": round(R.mean().item(), 4),
        "bertscore_f1": round(F1.mean().item(), 4)
    }

