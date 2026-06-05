#include <stdio.h>

int binarySearch(int arr[], int low, int high, int target) {
    if (low <= high) {
        int mid = low + (high - low) / 2;

        if (arr[mid] == target) {
            return mid;
        }

        if (arr[mid] > target) {
            return binarySearch(arr, low, mid - 1, target);
        }

        return binarySearch(arr, mid + 1, high, target);
    }

    return -1;
}

int main() {
    int a, target;
    printf("Enter the length of array you want to enter: ");
    if (scanf("%d", &a) != 1 || a <= 0) return 1;

    int arr[a];
    printf("Enter %d elements (in sorted order):\n", a);
    for (int i = 0; i < a; i++) {
        scanf("%d", &arr[i]);
    }

    printf("Enter the element you want to search: ");
    scanf("%d", &target);

    int result = binarySearch(arr, 0, a - 1, target);

    if (result != -1) {
        printf("Element found at index: %d\n", result);
    } else {
        printf("Element not found in the array.\n");
    }

    return 0;
}