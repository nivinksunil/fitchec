from typing import *


def solution(array_size: int, operations: List[str]) -> List[int]:
    """
    Executes a sequence of operations on an array with undo/redo semantics.

    Parameters
    ----------
    array_size : int
        Size of the array (N).
        The array is initially initialized as:
        [0, 0, ..., 0]  (length = array_size)

    operations : list[str]
        List of operations to execute in order.
        Each operation is a string, for example:
            "ADD 0 4 2"
            "SET 3 10"
            "UNDO 2"
            "REDO 1"
            "QUERY 1 3"

    Returns
    -------
    list[int]
        List of outputs corresponding to QUERY operations,
        in the order they appear.
        Each element should be an integer representation of the result.
    """
    result = []

    # initialize the array with zeros
    arr = [0] * array_size

    # history keeps track of all applied modifications so we can undo them
    # each entry is a tuple like ("ADD", l, r, x) or ("SET", i, new_val, old_val)
    history = []

    # redo_stack keeps undone operations so we can redo them later
    redo_stack = []

    for op in operations:
        parts = op.strip().split()
        cmd = parts[0]

        if cmd == "ADD":
            l = int(parts[1])
            r = int(parts[2])
            x = int(parts[3])

            # apply the add operation on the range
            for i in range(l, r + 1):
                arr[i] += x

            # save it to history so we can undo later
            history.append(("ADD", l, r, x))

            # new modification means we can't redo old stuff anymore
            redo_stack.clear()

        elif cmd == "SET":
            idx = int(parts[1])
            x = int(parts[2])

            # store old value before overwriting, we need it for undo
            old_val = arr[idx]
            arr[idx] = x

            # save both old and new value in history
            history.append(("SET", idx, x, old_val))

            # clear redo since a new modification happened
            redo_stack.clear()

        elif cmd == "UNDO":
            k = int(parts[1])

            # undo the last k modifications one by one
            for _ in range(k):
                last_op = history.pop()

                if last_op[0] == "ADD":
                    # reverse an ADD by subtracting
                    _, l, r, x = last_op
                    for i in range(l, r + 1):
                        arr[i] -= x

                elif last_op[0] == "SET":
                    # reverse a SET by restoring old value
                    _, idx, new_val, old_val = last_op
                    arr[idx] = old_val

                # push to redo stack so we can redo if needed
                redo_stack.append(last_op)

        elif cmd == "REDO":
            k = int(parts[1])

            # redo the last k undone operations
            for _ in range(k):
                redo_op = redo_stack.pop()

                if redo_op[0] == "ADD":
                    # reapply the add
                    _, l, r, x = redo_op
                    for i in range(l, r + 1):
                        arr[i] += x

                elif redo_op[0] == "SET":
                    # reapply the set
                    _, idx, new_val, old_val = redo_op
                    arr[idx] = new_val

                # put it back in history since it's active again
                history.append(redo_op)

        elif cmd == "QUERY":
            l = int(parts[1])
            r = int(parts[2])

            # just sum up the range and add to results
            total = 0
            for i in range(l, r + 1):
                total += arr[i]
            result.append(total)

    return result


# ADD YOUR FILENAMES HERE
INPUT_FILE_NAME = ""
OUTPUT_FILE_NAME = ""

# DO NOT EDIT THIS SECTION
with open(INPUT_FILE_NAME, "r") as file, open(OUTPUT_FILE_NAME, "w") as file1:
    lines = [line.strip() for line in file if line.strip()]
    output_lines = []
    for line in lines:
        parts = line.split("|")

        first = parts[0].split(",", 1)
        K = int(first[0].strip())

        ops = [first[1].strip()] + [p.strip() for p in parts[1:]]

        result = solution(K, ops)
        result = map(str, result)
        output_lines.append(" ".join(result))
        with open(OUTPUT_FILE_NAME, "w") as f:
            f.write("\n".join(output_lines))
