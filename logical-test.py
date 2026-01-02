'''
Assumptions:
------------
- Input is a list of strings.
- Each string is in the format "start-end".
- Ranges are inclusive.
'''

def main(list_numbers):
    invalid_numbers_list = []
    for current in list_numbers:
        start_str, end_str = current.strip().split("-")
        start, end = int(start_str), int(end_str)

        for x in range(start, end + 1):
            if not is_valid(x):
                invalid_numbers_list.append(x)
                print(str(x) + ' is invalid')
    print(sum(invalid_numbers_list))


def is_valid(n):
    s = str(n)
    return s not in (s + s)[1:-1]


def __init__():
    test_numbers = [
    "11-22",
    "99-111",
    "999-1010",
    "1188511885-1188511885",
    "222222-222222",
    "446446-446446",
    "38593859-38593859",
    "565656-565656",
    "824824824-824824824",
    "2121212121-2121212121"
    ]

    test_numbers_2 = [
    "46452718-46482242",
    "16-35",
    "92506028-92574540",
    "1515128146-1515174322",
    "56453-79759",
    "74-94",
    "798-971",
    "49-66",
    "601-752",
    "3428-4981",
    "511505-565011",
    "421819-510058",
    "877942-901121",
    "39978-50500",
    "9494916094-9494978970",
    "7432846301-7432888696",
    "204-252",
    "908772-990423",
    "21425-25165",
    "1030-1285",
    "7685-9644",
    "419-568",
    "474396757-474518094",
    "5252506279-5252546898",
    "4399342-4505058",
    "311262290-311393585",
    "1895-2772",
    "110695-150992",
    "567521-773338",
    "277531-375437",
    "284-364",
    "217936-270837",
    "3365257-3426031",
    "29828-36350"
    ]

    main(test_numbers_2)

__init__()


'''
98769876
9876987698769876
'''