#include<stdio.h>
#include<math.h>
int main(){
    int a,b;
    printf("enter the length of th series you want : ");
    scanf("%d",&a);
    // to print  1 + 1/2 + 1/4 + ... 1/2^n-1
    // int i=0;
    float val_to_add=1.0;
    float sum=1.0;
    for (int i=1 ; i<a ; i++){
        // val_to_add = val_to_add*2;
        // sum = (float)(sum + 1/val_to_add);
        sum = sum + 1/pow(2,i);
    }
    printf("the end value is : %0.4f",sum);
}


/*------------USE GP AND THEN O(1) --------------*/

// a * (1-r^n)/(1-r)


// int main(){
//     int a;
//     printf("enter the length of the series : ");
//     scanf("%d",&a);
//     float r = 1/2;
//     float n = a;
//     float k = 1.0;
//     printf("the sum is : %f",k*((float)pow(1-r,n)/(1-r)));

// }
