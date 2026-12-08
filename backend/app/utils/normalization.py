def clamp(value, minimum=0, maximum=100):
    """
    Keep a value within the specified range.
    """
    return max(minimum, min(value, maximum))


def min_max_normalize(value, minimum, maximum):
    """
    Convert a value into a score between 0 and 100.
    Higher values receive higher scores.
    """

    if maximum < minimum:
        raise ValueError("Maximum cannot be below minimum")

    if maximum == minimum:
        return 50.0

    score = (
        (value - minimum) /
        (maximum - minimum)
    ) * 100

    return round(clamp(score), 2)


def inverse_normalize(value, minimum, maximum):
    """
    Convert a value into a score between 0 and 100.
    Lower values receive higher scores.
    """

    score = min_max_normalize(
        value,
        minimum,
        maximum
    )

    return round(100 - score, 2)


def percentile_normalize(value, values):
    """
    Calculate a percentile-based score using
    a reference group of values.
    """

    if not values:
        return None

    if len(values) == 1:
        return 50.0

    if min(values) == max(values):
        return 50.0

    lower_count = sum(
        1 for item in values if item < value
    )

    equal_count = sum(
        1 for item in values if item == value
    )

    if equal_count:
        rank = lower_count + (equal_count - 1) / 2
    else:
        rank = lower_count - 0.5

    score = (
        rank / (len(values) - 1)
    ) * 100

    return round(clamp(score), 2)
